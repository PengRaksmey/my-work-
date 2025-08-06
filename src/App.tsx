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
<<<<<<< HEAD
import BuildingInformation from "./pages/infrastructure/buildingInformation.tsx";
import SortableFormList from "./pages/admin/provinces/SortableFormList.tsx";
import FormSchoolInfra from "./pages/infrastructure/FormSchoolInfra.tsx";
import StudentInformationPage from "./pages/general/studentInfo/StudentInformationPage.tsx";
import InsertStudentPage from "./pages/general/studentInfo/InsertStudentPage.tsx";
=======
import StudentInformationPage from "./pages/general/studentInfo/StudentInformationPage.tsx";
// import SchoolInfrastructure from "./pages/infrastructure/SchoolInfrastructure.tsx";
import BuildingInformation from "./pages/infrastructure/buildingInformation.tsx";
// import CreateFormPage from "./pages/admin/form/CreateFormPage.tsx";
import SortableFormList from "./pages/admin/provinces/SortableFormList.tsx";
import FormSchoolInfra from "./pages/infrastructure/FormSchoolInfra.tsx";
import InsertStudentPage from "./pages/general/studentInfo/pages/InsertStudentPage.tsx";

// function App() {
//   const [currentTheme, setCurrentTheme] = useState<string>(
//     localStorage.getItem("appThemeMode") || "light"
//   );
//   const [currentLang, setCurrentLang] = useState<string>(
//     localStorage.getItem("appLang") || "kmKH"
//   );

//   useEffect(() => {
//     onThemeChange(currentTheme);
//     onLangChange(currentLang);
//   }, [currentLang, currentTheme]);

//   const onThemeChange = (theme: string) => {
//     setCurrentTheme(theme);
//   };
//   const onLangChange = (lang: string) => {
//     setCurrentLang(lang);
//     dayjs.locale(lang);
//   };

//   const themeConfig: ThemeConfig = {
//     algorithm:
//       currentTheme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
//     token: {
//       colorPrimary: "#1677ff",
//       fontFamily: "Kantumruy Pro, sans-serif",
//     },
//   };
//   const { themeConfig, antdLocale } = useAppSettings();

//   return (
//     <>
//       {/* <ConfigProvider
//         theme={themeConfig}
//         locale={currentLang === "kmKH" ? kmKH : enUS}
//       > */}
//       <ConfigProvider theme={themeConfig} locale={antdLocale}>
//         <HappyProvider>
//           <BrowserRouter>
//             <Routes>
//               <Route
//                 path="/"
//                 element={
//                   <MainLayout
//                   // onThemeChange={onThemeChange}
//                   // currentTheme={currentTheme}
//                   // onLangChange={onLangChange}
//                   // currentLang={currentLang}
//                   />
//                 }
//               >
//                 <Route index element={<OverviewPage />} />
//                 {/* User Route */}
//                 <Route path="user_management/users" element={<UsersPage />} />
//                 <Route
//                   path="school_mgt/regions"
//                   element={<RegionsPage />}
//                 />
//                 <Route
//                   path="school_mgt/provinces"
//                   element={<ProvincesPage />}
//                 />
//                 <Route path="*" element={<div>Not Found 404</div>} />
//               </Route>

//               {/* Auth */}
//               <Route
//                 path="/login"
//                 element={
//                   <LoginPage
//                   // onThemeChange={onThemeChange}
//                   // currentTheme={currentTheme}
//                   // onLangChange={onLangChange}
//                   // currentLang={currentLang}
//                   />
//                 }
//               />
//             </Routes>
//           </BrowserRouter>
//         </HappyProvider>
//       </ConfigProvider>
//     </>
//   );
// }
>>>>>>> 89a8788c9950d824739f141d8447a6581abc92d3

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
<<<<<<< HEAD
                  />

=======
                    />
>>>>>>> 89a8788c9950d824739f141d8447a6581abc92d3
                  {/* Infrastructure Routes */}
                  <Route
                    path="buildinginfo"
                    element={<BuildingInformation />}
                  />
                  <Route
                    path="insert_student"
                    element={<InsertStudentPage />}
                  />
                  <Route
                    path="student_information"
                    element={<StudentInformationPage />}
                  />
                  <Route
                    path="form_school_infra"
<<<<<<< HEAD
                    element={<FormSchoolInfra schoolId={0} />}
                  />

=======
                    element={<FormSchoolInfra/>}
                  />
                  
>>>>>>> 89a8788c9950d824739f141d8447a6581abc92d3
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
