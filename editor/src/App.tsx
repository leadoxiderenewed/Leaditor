import { useEditorStore } from './store';
import { ProjectHub } from './ProjectHub';
import { Workspace } from './Workspace';

function App() {
  const { activeProjectId } = useEditorStore();

  return (
    <>
      {activeProjectId ? <Workspace /> : <ProjectHub />}
    </>
  );
}

export default App;