import Dashboard from "components/organisms/Dashboard";
import { report } from "lib/sales";
export default function Page() {
  return <Dashboard initial={report("2024", 0)} />;
}
