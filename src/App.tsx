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
import SchoolInfrastructure from "./pages/infrastructure/SchoolInfrastructure.tsx";
import SortableFormList from "./pages/admin/provinces/SortableFormList.tsx";
import SurveysPage from "./pages/admin/surveys/SurveysPage.tsx";
import SurveyBuilderPage from "./pages/admin/surveys/SurveyBuilderPage.tsx";
import SurveyResponsesPage from "./pages/admin/surveys/SurveyResponsesPage.tsx";
import SurveyAnalyticsPage from "./pages/admin/surveys/SurveyAnalyticsPage.tsx";
import BuildingInformation from "./pages/infrastructure/buildingInformation.tsx";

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
                    path="general/schoolinfo"
                    element={<SchoolInformation />}
                  />

                  {/* Infrastructure Routes */}
                  <Route
                    path="buildinginfo"
                    element={<BuildingInformation />}
                  />
                  <Route
                    path="school_infrastructure"
                    element={<SchoolInfrastructure />}
                  />
                  {/* <Route
                    path="form_school_infra"
                    element={<FormSchoolInfra />}
                  /> */}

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

                  {/* Survey Management Routes */}
                  <Route path="surveys" element={<SurveysPage />} />
                  <Route
                    path="surveys/create"
                    element={<SurveyBuilderPage />}
                  />
                  <Route
                    path="surveys/edit/:id"
                    element={<SurveyBuilderPage />}
                  />
                  <Route
                    path="surveys/:id/responses"
                    element={<SurveyResponsesPage />}
                  />
                  <Route
                    path="surveys/:id/analytics"
                    element={<SurveyAnalyticsPage />}
                  />

                  {/* Profile Route */}
                  <Route path="profile" element={<ProfilePage />} />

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
