import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import FacultyDashboard from './FacultyDashboard'
import CourseList from './CourseList'
import CreateCourse from './CreateCourse'
import CourseDetails from './CourseDetails'
import StudentManagement from './StudentManagement'
import Analytics from './Analytics'

const CreateCourseWrapper = () => {
  const { courseId } = useParams<{ courseId: string }>()
  return <CreateCourse courseId={courseId} />
}

const FacultyPortal = () => {
  return (
    <Routes>
      <Route path="/" element={<FacultyDashboard />} />
      <Route path="/courses" element={<CourseList />} />
      <Route path="/courses/create" element={<CreateCourse />} />
      <Route path="/courses/:courseId" element={<CourseDetails />} />
      <Route path="/courses/:courseId/edit" element={<CreateCourseWrapper />} />
      <Route path="/students" element={<StudentManagement />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="*" element={<Navigate to="/faculty" replace />} />
    </Routes>
  )
}

export default FacultyPortal

