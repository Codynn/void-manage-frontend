import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { useGetUsers } from "@/services/api/user.api";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Shield, Mail, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AddUserDialog from "@/components/user/AddUserDialog";
import type { IUserData } from "@/types/user.type";

const AdminsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: usersResponse, isLoading } = useGetUsers();
  const navigate = useNavigate();

  const admins = useMemo(() => {
    const all = (usersResponse?.items || []).filter((u: IUserData) => u.role === "ADMIN");
    if (!searchTerm) return all;
    const q = searchTerm.toLowerCase();
    return all.filter((u: IUserData) =>
      u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [usersResponse, searchTerm]);

  return (
    <main className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <TitleHeader
          title="Admins"
          description="Manage administrator accounts"
          link="/admin/dashboard"
        />
        <AddUserDialog />
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search admins..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary" className="text-sm">
          {admins.length} admin{admins.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      ) : admins.length === 0 ? (
        <Card className="p-8 text-center">
          <Shield className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground mb-1">
            {searchTerm ? "No admins match your search." : "No admins found."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {admins.map((admin: IUserData) => (
            <Card
              key={admin._id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/admin/users/${admin._id}`)}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-purple-600 text-white font-semibold">
                    {admin.username.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">{admin.username}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3 shrink-0" />{admin.email}
                  </p>
                  {admin.createdAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Joined {new Date(admin.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
};

export default AdminsPage;
