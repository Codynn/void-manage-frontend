import { useParams, useNavigate, Link } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetBatchById } from "@/services/api/batch.api";
import { Button } from "@/components/ui/button";
import AssignInternDialog from "@/components/common/AssignInternDialog";
import { Calendar, Users } from "lucide-react";

const BatchDetailPage = () => {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetBatchById(batchId);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!data) return <div className="p-6">Batch not found</div>;

  const collegeName = typeof data.college === "object" ? data.college?.name : null;

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title={data.name} description={collegeName || "Batch details"} link="/admin/batches" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Batch Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Badge variant={data.status === "active" ? "default" : "secondary"}>{data.status}</Badge>
            {collegeName && <p>College: {collegeName}</p>}
            {data.startDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Start: {new Date(data.startDate).toLocaleDateString()}</p>}
            {data.endDate && <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />End: {new Date(data.endDate).toLocaleDateString()}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Statistics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total interns: <strong>{data.interns?.length || 0}</strong></p>
            <p>Active: <strong>{data.interns?.filter((i: any) => !i.archived).length || 0}</strong></p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" />Interns in {data.name}</CardTitle>
            <AssignInternDialog entityId={data._id} entityName={data.name} field="batch" invalidateKey="batch" />
          </div>
        </CardHeader>
        <CardContent>
          {(!data.interns || data.interns.length === 0) ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No interns in this batch yet.</p>
              <div className="flex items-center justify-center gap-2">
                <AssignInternDialog entityId={data._id} entityName={data.name} field="batch" invalidateKey="batch" />
                <Link to="/admin/users">
                  <Button variant="ghost" size="sm">Go to Users</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">College</th>
                    <th className="pb-2 pr-4">Department</th>
                    <th className="pb-2 pr-4">Start Date</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.interns.map((intern: any) => (
                    <tr key={intern._id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                      onClick={() => navigate(`/admin/users/${intern._id}`)}>
                      <td className="py-2 pr-4 font-medium">{intern.username}</td>
                      <td className="py-2 pr-4">{intern.email}</td>
                      <td className="py-2 pr-4">{typeof intern.college === "object" ? intern.college?.name : "—"}</td>
                      <td className="py-2 pr-4">{typeof intern.department === "object" ? intern.department?.name : "—"}</td>
                      <td className="py-2 pr-4">{intern.startDate ? new Date(intern.startDate).toLocaleDateString() : "—"}</td>
                      <td className="py-2"><Badge variant={intern.archived ? "secondary" : "default"}>{intern.archived ? "Archived" : "Active"}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default BatchDetailPage;
