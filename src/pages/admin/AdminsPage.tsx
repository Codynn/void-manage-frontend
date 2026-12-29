import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import TitleHeader from "@/components/layout/TitleHeader";
import { useGetUsers } from "@/services/api/user.api";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Shield, Mail, ExternalLink, GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AddUserDialog from "@/components/user/AddUserDialog";
import type { IUserData } from "@/types/user.type";

const AdminsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("admins");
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

  const collegeReps = useMemo(() => {
    const all = (usersResponse?.items || []).filter((u: IUserData) => u.role === "COLLEGE_REP");
    if (!searchTerm) return all;
    const q = searchTerm.toLowerCase();
    return all.filter((u: IUserData) =>
      u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [usersResponse, searchTerm]);

  const renderUserGrid = (users: IUserData[], emptyIcon: React.ReactNode, emptyText: string) => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      );
    }
    if (users.length === 0) {
      return (
        <Card className="p-8 text-center">
          {emptyIcon}
          <p className="text-muted-foreground mb-1">
            {searchTerm ? "No results match your search." : emptyText}
          </p>
        </Card>
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user: IUserData) => (
          <Card
            key={user._id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(`/admin/users/${user._id}`)}
          >
            <CardContent className="flex items-center gap-4 p-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-purple-600 text-white font-semibold">
                  {user.username.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{user.username}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1 truncate">
                  <Mail className="h-3 w-3 shrink-0" />{user.email}
                </p>
                {user.createdAt && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Joined {new Date(user.createdAt).toLocaleDateString()}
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
    );
  };

  return (
    <main className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <TitleHeader
          title="Admins & Representatives"
          description="Manage administrator and college representative accounts"
          link="/admin/dashboard"
        />
        <AddUserDialog />
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="admins">
            Admins ({admins.length})
          </TabsTrigger>
          <TabsTrigger value="college-reps">
            College Representatives ({collegeReps.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="admins" className="mt-4">
          {renderUserGrid(
            admins,
            <Shield className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />,
            "No admins found."
          )}
        </TabsContent>

        <TabsContent value="college-reps" className="mt-4">
          {renderUserGrid(
            collegeReps,
            <GraduationCap className="mx-auto mb-4 h-12 w-12 text-muted-foreground opacity-50" />,
            "No college representatives found."
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default AdminsPage;
