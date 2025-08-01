
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminAppointmentList } from "@/components/admin/AdminAppointmentList";

const Admin = () => {
  return (
    <div className="flex min-h-screen bg-secondary/20">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-auto">
        <AdminAppointmentList />
      </div>
    </div>
  );
};

export default Admin;
