import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { portals } from "./data/portals";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import {
  HodDashboard,
  HodFacultyPage,
  LiveAppointmentsList,
  LiveNoticesList,
  LiveOperationsList,
  LiveReviewsList,
  LiveScheduleList,
  OfficeDashboard,
  OfficeRequests,
  ParentAttendance,
  ParentDashboard,
  ParentProgress,
  ParentTimetable,
  PrincipalDashboard,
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
        <Route path="/parent/notices" element={<LiveNoticesList audience="parent" />} />
      </Route>

      <Route element={<AppShell portal={portals.hod} />}>
        <Route path="/hod" element={<HodDashboard />} />
        <Route path="/hod/progress" element={<ParentProgress />} />
        <Route path="/hod/faculty" element={<HodFacultyPage />} />
        <Route path="/hod/attendance" element={<ParentAttendance />} />
        <Route path="/hod/timetable" element={<ParentTimetable />} />
        <Route path="/hod/reviews" element={<LiveReviewsList kind="hod_review" title="Review queue" />} />
        <Route path="/hod/notices" element={<LiveNoticesList audience="hod" />} />
      </Route>

      <Route element={<AppShell portal={portals.principal} />}>
        <Route path="/principal" element={<PrincipalDashboard />} />
        <Route path="/principal/academics" element={<ParentProgress />} />
        <Route path="/principal/people" element={<HodFacultyPage />} />
        <Route path="/principal/operations" element={<LiveOperationsList />} />
        <Route path="/principal/schedule" element={<LiveScheduleList audience="principal" />} />
        <Route path="/principal/approvals" element={<LiveReviewsList kind="principal_approval" title="Approvals" />} />
        <Route path="/principal/notices" element={<LiveNoticesList audience="principal" />} />
      </Route>

      <Route element={<AppShell portal={portals.office} />}>
        <Route path="/office" element={<OfficeDashboard />} />
        <Route path="/office/requests" element={<OfficeRequests />} />
        <Route path="/office/admissions" element={<HodFacultyPage />} />
        <Route path="/office/fees" element={<StudentPayments />} />
        <Route path="/office/appointments" element={<LiveAppointmentsList />} />
        <Route path="/office/notices" element={<LiveNoticesList audience="office" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
