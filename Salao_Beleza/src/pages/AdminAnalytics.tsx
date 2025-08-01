
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminAnalytics } from "@/components/admin/AdminAnalytics";

const AdminAnalyticsPage = () => {
  return (
    <div className="flex min-h-screen bg-secondary/20">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-auto">
        <AdminAnalytics />
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
