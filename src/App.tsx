import { DatabaseModule } from './modules/DatabaseModule';
import { DimensionsModule } from './modules/DimensionsModule';
import { EstimationModule } from './modules/EstimationModule';
import { HomeModule } from './modules/HomeModule';
import { ParametersModule } from './modules/ParametersModule';
import { ProjectsModule } from './modules/ProjectsModule';
import { ReportsModule } from './modules/ReportsModule';
import { LoginScreen } from './components/LoginScreen';
import { PlatformShell } from './components/PlatformShell';
import { useApp } from './state/AppContext';

export const App = () => {
  const { state, account } = useApp();
  if (!account) return <LoginScreen />;
  const module = {
    home: <HomeModule />, dimensions: <DimensionsModule />, database: <DatabaseModule />, parameters: <ParametersModule />,
    estimation: <EstimationModule />, projects: <ProjectsModule />, reports: <ReportsModule />,
  }[state.activeTab];
  return <PlatformShell>{module}</PlatformShell>;
};
