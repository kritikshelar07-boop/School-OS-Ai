import { getDb, run, get } from "./client";
import { hashPassword } from "../auth";

async function seed() {
  const db = getDb();
  const existing = get<{ id: number }>("SELECT id FROM schools WHERE code = :code", {
    ":code": "DPS-MUM-2026",
  });
  if (existing) {
    console.log("Already seeded. Skipping. Delete data/schoolos.db to reseed.");
    return;
  }

  const pass = await hashPassword("password123");

  db.exec("BEGIN");
  try {
    run("INSERT INTO schools (name, code) VALUES (:name, :code)", {
      ":name": "Delhi Public School, Mumbai",
      ":code": "DPS-MUM-2026",
    });
    const schoolId = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;

    run("INSERT INTO classes (school_id, grade, section) VALUES (:s,'8','B')", { ":s": schoolId });
    const classId = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;

    // Principal
    run(
      `INSERT INTO users (school_id, role, name, email, phone, password_hash)
       VALUES (:s,'principal','Dr. Anjali Desai','principal@dps-mumbai.edu','+91 98200 00001',:p)`,
      { ":s": schoolId, ":p": pass }
    );

    // Teacher
    run(
      `INSERT INTO users (school_id, role, name, email, phone, password_hash)
       VALUES (:s,'teacher','Mrs. Priya Iyer','priya.iyer@dps-mumbai.edu','+91 98200 00002',:p)`,
      { ":s": schoolId, ":p": pass }
    );
    const teacherId = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;
    run(
      "INSERT INTO teachers (user_id, subject, class_id) VALUES (:u,'Physics',:c)",
      { ":u": teacherId, ":c": classId }
    );

    // Parent
    run(
      `INSERT INTO users (school_id, role, name, email, phone, password_hash)
       VALUES (:s,'parent','Sanjay Mehta','sanjay.mehta@gmail.com','+91 98765 43210',:p)`,
      { ":s": schoolId, ":p": pass }
    );
    const parentId = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;

    // Student
    run(
      `INSERT INTO users (school_id, role, name, email, phone, password_hash)
       VALUES (:s,'student','Aarav Mehta','aarav.mehta@dps-mumbai.edu',NULL,:p)`,
      { ":s": schoolId, ":p": pass }
    );
    const studentId = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;
    run(
      "INSERT INTO students (user_id, class_id, parent_id, roll_no) VALUES (:u,:c,:p,12)",
      { ":u": studentId, ":c": classId, ":p": parentId }
    );

    // A second student/parent pair for realism
    run(
      `INSERT INTO users (school_id, role, name, email, password_hash)
       VALUES (:s,'parent','Meena Rao','meena.rao@gmail.com',:p)`,
      { ":s": schoolId, ":p": pass }
    );
    const parent2Id = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;
    run(
      `INSERT INTO users (school_id, role, name, email, password_hash)
       VALUES (:s,'student','Ishita Rao','ishita.rao@dps-mumbai.edu',:p)`,
      { ":s": schoolId, ":p": pass }
    );
    const student2Id = (get<{ id: number }>("SELECT last_insert_rowid() as id"))!.id;
    run(
      "INSERT INTO students (user_id, class_id, parent_id, roll_no) VALUES (:u,:c,:p,3)",
      { ":u": student2Id, ":c": classId, ":p": parent2Id }
    );

    // Attendance — last 10 school days for both students
    const statuses: Record<number, string[]> = {
      [studentId]: ["present","present","late","absent","present","present","present","late","present","present"],
      [student2Id]: ["present","present","present","present","present","present","absent","present","present","present"],
    };
    const today = new Date();
    let dayOffset = 0;
    for (let i = 0; i < 10; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - dayOffset);
      // skip weekends
      while (d.getDay() === 0 || d.getDay() === 6) {
        dayOffset++;
        d.setDate(today.getDate() - dayOffset);
      }
      const dateStr = d.toISOString().slice(0, 10);
      for (const sid of [studentId, student2Id]) {
        run(
          "INSERT OR IGNORE INTO attendance (student_id, date, status, marked_by) VALUES (:sid,:d,:st,:by)",
          { ":sid": sid, ":d": dateStr, ":st": statuses[sid][i], ":by": teacherId }
        );
      }
      dayOffset++;
    }

    // Homework
    run(
      `INSERT INTO homework (class_id, subject, title, description, due_date, created_by)
       VALUES (:c,'Physics','Chapter 4 Numericals','Solve Q1-Q15 from the Newton''s Laws worksheet.',:d,:by)`,
      { ":c": classId, ":d": new Date(Date.now() + 2 * 86400000).toISOString().slice(0,10), ":by": teacherId }
    );
    run(
      `INSERT INTO homework (class_id, subject, title, description, due_date, created_by)
       VALUES (:c,'Mathematics','Algebra Revision Sheet','Complete worksheet before Friday quiz.',:d,:by)`,
      { ":c": classId, ":d": new Date(Date.now() + 4 * 86400000).toISOString().slice(0,10), ":by": teacherId }
    );

    // Diary entries
    run(
      `INSERT INTO diary_entries (student_id, type, message, created_by, acknowledged)
       VALUES (:sid,'appreciation','Excellent lab report, Aarav. Keep it up!',:by,0)`,
      { ":sid": studentId, ":by": teacherId }
    );
    run(
      `INSERT INTO diary_entries (student_id, type, message, created_by, acknowledged)
       VALUES (:sid,'note','Reminder: PTM scheduled for 28 Jul, 4 PM.',:by,0)`,
      { ":sid": studentId, ":by": teacherId }
    );

    // Fees
    run(
      `INSERT INTO fees (student_id, term, amount, due_date, status)
       VALUES (:sid,'Term 1 Tuition',45000,'2026-06-15','paid')`,
      { ":sid": studentId }
    );
    run(
      `INSERT INTO fees (student_id, term, amount, due_date, status)
       VALUES (:sid,'Term 2 Tuition',12000,'2026-08-05','due')`,
      { ":sid": studentId }
    );

    // Timetable (Mon-Fri, 5 periods)
    const subjects = ["Mathematics", "Physics Lab", "English", "History", "Sports"];
    const times = [["09:00","10:00"],["10:00","11:00"],["11:00","12:00"],["12:15","13:15"],["14:00","15:00"]];
    for (let day = 1; day <= 5; day++) {
      subjects.forEach((subj, idx) => {
        run(
          `INSERT INTO timetable (class_id, day_of_week, period, subject, teacher_id, start_time, end_time)
           VALUES (:c,:d,:p,:subj,:t,:st,:et)`,
          { ":c": classId, ":d": day, ":p": idx + 1, ":subj": subj, ":t": teacherId, ":st": times[idx][0], ":et": times[idx][1] }
        );
      });
    }

    db.exec("COMMIT");
    console.log("Seed complete.");
    console.log("Demo logins (password: password123):");
    console.log("  Principal: principal@dps-mumbai.edu");
    console.log("  Teacher:   priya.iyer@dps-mumbai.edu");
    console.log("  Parent:    sanjay.mehta@gmail.com");
    console.log("  Student:   aarav.mehta@dps-mumbai.edu");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

seed().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
