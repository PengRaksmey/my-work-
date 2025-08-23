import MainLayout from "./components/layouts/MainLayout";
import { ConfigProvider } from "antd";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import OverviewPage from "./pages/overviews/OverviewPage";
import "dayjs/locale/km";
import RegionsPage from "./pages/admin/regions/RegionsPage";
import ProvincesPage from "./pages/admin/provinces/ProvincesPage";
import LoginPage from "./pages/auth/LoginPage";
import { HappyProvider } from "@ant-design/happy-work-theme";
import UsersPage from "./pages/admin/users/UsersPage";
import { useAppSettings } from "./contexts/useAppSettings";
import RolesPage from "./pages/admin/users/RolesPage";
import PermissionsPage from "./pages/admin/users/PermissionsPage";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import DistrictsPage from "./pages/admin/districts/DistrictPage.tsx";
import CommunesPage from "./pages/admin/communes/CommunesPage.tsx";
import SchoolsPage from "./pages/admin/schools/SchoolsPage.tsx";
import ProjectTypesPage from "./pages/admin/projectTypes/ProjectTypesPage.tsx";
import ProfilePage from "./pages/profile/ProfilePage.tsx";
import SchoolInformation from "./pages/general/SchoolInformation.tsx";
import TeacherInformation from "./pages/general/TeacherInformation.tsx";
import StudentInformationPage from "./pages/general/studentInfo/StudentInformationPage.tsx";
import SortableFormList from "./pages/admin/provinces/SortableFormList.tsx";
import FormSchoolInfra from "./pages/infrastructure/pages/FormSchoolInfra.tsx";
import InsertStudentPage from "./pages/general/studentInfo/pages/InsertStudentPage.tsx";
import EvaluationPage from "./pages/evaluation/EvaluationPage.tsx";
import SurveysListPage from "./pages/admin/surveys/SurveysListPage.tsx";
import SurveyCreatePage from "./pages/admin/surveys/SurveyCreatePage.tsx";
import BuildingInsert from "./pages/infrastructure/pages/BuildingInsert.tsx";
import BuildingConditionInsert from "./pages/infrastructure/pages/BuidingConditionInsert.tsx";
import SchoolInfrastructure from "./pages/infrastructure/pages/SchoolInfrastructure.tsx";
import FormDataTeacher from "./pages/general/FormDataTeacher.tsx";


function App() {
  const { themeConfig, antdLocale } = useAppSettings();
  return (
    <>
      <AuthProvider>
        <ConfigProvider theme={themeConfig} locale={antdLocale}>
          <HappyProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<OverviewPage />} />
                  {/* General Information Routes */}
                  <Route
                    path="teacher_information"
                    element={<TeacherInformation />}
                  />
                  <Route
                    path="insert_student"
                    element={<InsertStudentPage />}
                  />
                  <Route
                    path="general/schoolinfo"
                    element={<SchoolInformation />}
                  />
                  <Route
                    path="student_information"
                    element={<StudentInformationPage />}
                  />
                  <Route
                    path="form_data_teacher"
                    element={<FormDataTeacher/>}
                  />
                  {/* Infrastructure Routes */}
                  <Route path="buildinginfo" element={<BuildingInsert />} />
                  <Route
                    path="building_condition_insert"
                    element={<BuildingConditionInsert />}
                  />
                  <Route
                    path="SchoolInfrastructure"
                    element={<SchoolInfrastructure />}
                  />
                  <Route
                    path="form_school_infra"
                    element={<FormSchoolInfra  />}
                  />
                  <Route path="evaluation" element={<EvaluationPage />} />

                  {/* Survey Management Routes */}
                  <Route path="admin/surveys" element={<SurveysListPage />} />
                  <Route
                    path="admin/surveys/create"
                    element={<SurveyCreatePage />}
                  />
                  <Route
                    path="admin/surveys/:id/edit"
                    element={<SurveyCreatePage />}
                  />

                  {/* User Management Routes */}
                  <Route path="user_mgt/users" element={<UsersPage />} />
                  <Route path="user_mgt/roles" element={<RolesPage />} />
                  <Route
                    path="user_mgt/permissions"
                    element={<PermissionsPage />}
                  />

                  {/* School Management Routes */}
                  <Route path="school_mgt/schools" element={<SchoolsPage />} />
                  <Route path="school_mgt/regions" element={<RegionsPage />} />
                  <Route
                    path="school_mgt/provinces"
                    element={<ProvincesPage />}
                  />
                  <Route
                    path="school_mgt/sort"
                    element={<SortableFormList />}
                  />
                  <Route
                    path="school_mgt/districts"
                    element={<DistrictsPage />}
                  />
                  <Route
                    path="school_mgt/communes"
                    element={<CommunesPage />}
                  />
                  <Route
                    path="school_mgt/project-types"
                    element={<ProjectTypesPage />}
                  />

                  {/* Profile Route */}
                  <Route path="profile" element={<ProfilePage />} />

                  {/* Student Management Route */}
                  <Route path="*" element={<div>Not Found 404</div>} />
                </Route>

                {/* Auth */}
                <Route path="/login" element={<LoginPage />} />
              </Routes>
            </BrowserRouter>
          </HappyProvider>
        </ConfigProvider>
      </AuthProvider>
    </>
  );
}

export default App;
