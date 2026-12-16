import { useParams, useNavigate, Link } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetCollegeById } from "@/services/api/college.api";
import { Button } from "@/components/ui/button";
import AssignInternDialog from "@/components/common/AssignInternDialog";
import { GraduationCap, Mail, Phone, MapPin, Calendar, User } from "lucide-react";

const CollegeDetailPage = () => {
  const { collegeId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGetCollegeById(collegeId);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!data) return <div className="p-6">College not found</div>;

  const batches = [...new Set((data.interns || []).map((i: any) => typeof i.batch === "object" ? i.batch?.name : i.batch).filter(Boolean))].sort();

  return (
    <main className="p-6 space-y-6">
      <TitleHeader
        title={data.name}
        description={data.shortName || "College details"}
        link="/admin/colleges"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data.contactPerson && <p className="flex items-center gap-2"><User className="h-3.5 w-3.5" />{data.contactPerson}</p>}
            {data.contactEmail && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{data.contactEmail}</p>}
            {data.contactPhone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{data.contactPhone}</p>}
            {data.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" />{data.address}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">MOU Details</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Badge variant={data.status === "active" ? "default" : data.status === "expired" ? "destructive" : "secondary"}>
              {data.status}
            </Badge>
            {data.mouSignedDate && (
              <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Signed: {new Date(data.mouSignedDate).toLocaleDateString()}</p>
            )}
            {data.mouExpiryDate && (
              <p className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5" />Expires: {new Date(data.mouExpiryDate).toLocaleDateString()}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Statistics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Total interns: <strong>{data.interns?.length || 0}</strong></p>
            <p>Active: <strong>{data.interns?.filter((i: any) => !i.archived).length || 0}</strong></p>
            <p>Batches: <strong>{batches.length}</strong></p>
          </CardContent>
        </Card>
      </div>

      {data.notes && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{data.notes}</p></CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Interns from {data.name}
            </CardTitle>
            <AssignInternDialog entityId={data._id} entityName={data.name} field="college" invalidateKey="college" />
          </div>
        </CardHeader>
        <CardContent>
          {(!data.interns || data.interns.length === 0) ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">No interns linked to this college yet.</p>
              <div className="flex items-center justify-center gap-2">
                <AssignInternDialog entityId={data._id} entityName={data.name} field="college" invalidateKey="college" />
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
                    <th className="pb-2 pr-4">Batch</th>
                    <th className="pb-2 pr-4">Department</th>
                    <th className="pb-2 pr-4">Start Date</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.interns.map((intern: any) => (
                    <tr
                      key={intern._id}
                      className="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                      onClick={() => navigate(`/admin/users/${intern._id}`)}
                    >
                      <td className="py-2 pr-4 font-medium">{intern.username}</td>
                      <td className="py-2 pr-4">{intern.email}</td>
                      <td className="py-2 pr-4">{typeof intern.batch === "object" ? intern.batch?.name : intern.batch || "—"}</td>
                      <td className="py-2 pr-4">
                        {typeof intern.department === "object" ? intern.department?.name : "—"}
                      </td>
                      <td className="py-2 pr-4">
                        {intern.startDate ? new Date(intern.startDate).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-2">
                        <Badge variant={intern.archived ? "secondary" : "default"}>
                          {intern.archived ? "Archived" : "Active"}
                        </Badge>
                      </td>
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

export default CollegeDetailPage;
