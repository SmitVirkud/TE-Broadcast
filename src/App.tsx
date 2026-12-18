import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { portals } from "./data/portals";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import {
  HodDashboard,
  HodFacultyPage,
  OfficeDashboard,
  OfficeRequests,
  ParentAttendance,
  ParentDashboard,
  ParentProgress,
  ParentTimetable,
  PrincipalDashboard,
  SimpleList,
} from "./pages/AdminPages";
import {
  StudentAttendance,
  StudentDashboard,
  StudentNoticesPage,
  StudentPayments,
  StudentRegistration,
  StudentResults,
  StudentSubjectsPage,
} from "./pages/StudentPages";
import {
  TeacherAttendance,
  TeacherClasses,
  TeacherDashboard,
  TeacherNotices,
  TeacherStudents,
} from "./pages/TeacherPages";
import { StudentAssignments, StudentFiles, TeacherAssignmentsPage, TeacherFiles } from "./pages/ClassroomPages";
import { studentNotices } from "./data/portals";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login/:role" element={<LoginPage />} />

      <Route element={<AppShell portal={portals.student} />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/payments" element={<StudentPayments />} />
        <Route path="/student/registration" element={<StudentRegistration />} />
        <Route path="/student/notices" element={<StudentNoticesPage />} />
        <Route path="/student/results" element={<StudentResults />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/subjects" element={<StudentSubjectsPage />} />
        <Route path="/student/files" element={<StudentFiles />} />
        <Route path="/student/assignments" element={<StudentAssignments />} />
      </Route>

      <Route element={<AppShell portal={portals.teacher} />}>
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/teacher/classes" element={<TeacherClasses />} />
        <Route path="/teacher/attendance" element={<TeacherAttendance />} />
        <Route path="/teacher/assignments" element={<TeacherAssignmentsPage />} />
        <Route path="/teacher/files" element={<TeacherFiles />} />
        <Route path="/teacher/students" element={<TeacherStudents />} />
        <Route path="/teacher/notices" element={<TeacherNotices />} />
      </Route>

      <Route element={<AppShell portal={portals.parent} />}>
        <Route path="/parent" element={<ParentDashboard />} />
        <Route path="/parent/attendance" element={<ParentAttendance />} />
        <Route path="/parent/progress" element={<ParentProgress />} />
        <Route path="/parent/fees" element={<StudentPayments />} />
        <Route path="/parent/timetable" element={<ParentTimetable />} />
        <Route
          path="/parent/notices"
          element={
            <SimpleList
              title="Notices"
              items={studentNotices.map((n) => `${n.tag}: ${n.title}`)}
            />
          }
        />
      </Route>

      <Route element={<AppShell portal={portals.hod} />}>
        <Route path="/hod" element={<HodDashboard />} />
        <Route path="/hod/progress" element={<ParentProgress />} />
        <Route path="/hod/faculty" element={<HodFacultyPage />} />
        <Route path="/hod/attendance" element={<ParentAttendance />} />
        <Route path="/hod/timetable" element={<ParentTimetable />} />
        <Route
          path="/hod/reviews"
          element={<SimpleList title="Review queue" items={["Linux Shell Scripting · 8 to review", "Microcontroller Interfacing · 4 to review", "Sensor Data Collection · 6 to review", "Department result request", "Lab occupancy request", "Elective change", "Makeup test approval"]} />}
        />
        <Route path="/hod/notices" element={<SimpleList title="Notices" items={["Semester 4 board meeting", "Internal assessment window"]} />} />
      </Route>

      <Route element={<AppShell portal={portals.principal} />}>
        <Route path="/principal" element={<PrincipalDashboard />} />
        <Route path="/principal/academics" element={<ParentProgress />} />
        <Route path="/principal/people" element={<HodFacultyPage />} />
        <Route
          path="/principal/operations"
          element={<SimpleList title="Operations" items={["Campus active · Academic year 2026–27", "5 items awaiting approval", "22 staff on campus today"]} />}
        />
        <Route
          path="/principal/schedule"
          element={<SimpleList title="Schedule" items={["10:00 AM Department review", "12:30 PM Faculty council", "03:00 PM Campus operations briefing"]} />}
        />
        <Route
          path="/principal/approvals"
          element={<SimpleList title="Approvals" items={["Department report · EC", "Faculty leave · 2 pending", "Lab procurement", "Event permission", "Scholarship list"]} />}
        />
        <Route path="/principal/notices" element={<SimpleList title="Notices" items={["Campus circular · Wednesday", "Innovation Week"]} />} />
      </Route>

      <Route element={<AppShell portal={portals.office} />}>
        <Route path="/office" element={<OfficeDashboard />} />
        <Route path="/office/requests" element={<OfficeRequests />} />
        <Route path="/office/admissions" element={<HodFacultyPage />} />
        <Route path="/office/fees" element={<StudentPayments />} />
        <Route
          path="/office/appointments"
          element={<SimpleList title="Appointments" items={["10:30 AM Jay Student · Bonafide certificate collection", "11:15 AM Riya Kulkarni · Transcript", "02:00 PM Walk-in window"]} />}
        />
        <Route path="/office/notices" element={<SimpleList title="Notices" items={["Fee reminder window is open", "ID card collection desk"]} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
