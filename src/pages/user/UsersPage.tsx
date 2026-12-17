import { useState, useMemo } from "react";
import TitleHeader from "@/components/layout/TitleHeader";
import { useGetUsers } from "@/services/api/user.api";
import { useGetColleges } from "@/services/api/college.api";
import { useGetBatches } from "@/services/api/batch.api";
import { useGetDepartments } from "@/services/api/department.api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import UserStats from "@/components/user/UserStats";
import UserGrid from "@/components/user/UserGrid";
import UserTable from "@/components/user/UserTable";
import MentorInternGrid from "@/components/user/MentorInternGrid";
import AddUserDialog from "@/components/user/AddUserDialog";
import BulkUploadUsersDialog from "@/components/user/BulkUploadUsersDialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search, X } from "lucide-react";
import type { IUserData } from "@/types/user.type";

const USERS_PER_PAGE = 9;
const NONE = "__all__";

const UsersPage = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [collegeFilter, setCollegeFilter] = useState(NONE);
  const [batchFilter, setBatchFilter] = useState(NONE);
  const [departmentFilter, setDepartmentFilter] = useState(NONE);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const { data: usersResponse, isLoading: usersLoading } = useGetUsers();
  const { data: colleges } = useGetColleges();
  const { data: batches } = useGetBatches();
  const { data: departments } = useGetDepartments();

  const currentUserRole = "ADMIN";

  const usersList = usersResponse?.items || [];

  const searchFiltered = useMemo(() => {
    let list = usersList;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter((u: IUserData) =>
        u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (collegeFilter !== NONE) {
      list = list.filter((u: IUserData) => {
        const cid = typeof u.college === "object" ? u.college?._id : u.college;
        return cid === collegeFilter;
      });
    }
    if (batchFilter !== NONE) {
      list = list.filter((u: IUserData) => {
        const bid = typeof u.batch === "object" ? u.batch?._id : u.batch;
        return bid === batchFilter;
      });
    }
    if (departmentFilter !== NONE) {
      list = list.filter((u: IUserData) => {
        const did = typeof u.department === "object" ? u.department?._id : u.department;
        return did === departmentFilter;
      });
    }
    return list;
  }, [usersList, searchTerm, collegeFilter, batchFilter, departmentFilter]);

  const filteredUsers = useMemo(
    () => ({
      all: searchFiltered.filter((user: IUserData) => user.role !== "ADMIN" && user.role !== "COLLEGE_REP"),
      mentors: searchFiltered.filter((user: IUserData) => user.role === "MENTOR"),
      interns: searchFiltered.filter((user: IUserData) => user.role === "INTERN"),
    }),
    [searchFiltered]
  );

  const hasActiveFilters = searchTerm || collegeFilter !== NONE || batchFilter !== NONE || departmentFilter !== NONE;

  const clearFilters = () => {
    setSearchTerm("");
    setCollegeFilter(NONE);
    setBatchFilter(NONE);
    setDepartmentFilter(NONE);
    setCurrentPage(1);
  };

  const mentorInternPairs = useMemo(() => {
    return filteredUsers.mentors.map((mentor: IUserData) => {
      const assignedInterns = filteredUsers.interns.filter((intern: IUserData) => {
        return intern.mentors?.some((m: any) => {
          return (
            m._id === mentor._id ||
            m.id === mentor._id ||
            m === mentor._id ||
            m?.username === mentor.username
          );
        });
      });

      return { mentor, interns: assignedInterns };
    });
  }, [filteredUsers.mentors, filteredUsers.interns]);

  const getPaginatedUsers = (users: IUserData[]) => {
    const startIndex = (currentPage - 1) * USERS_PER_PAGE;
    const endIndex = startIndex + USERS_PER_PAGE;
    return users.slice(startIndex, endIndex);
  };

  const getTotalPages = (users: IUserData[]) => {
    return Math.ceil(users.length / USERS_PER_PAGE);
  };

  // Get current tab's users
  const getCurrentTabUsers = () => {
    switch (activeTab) {
      case "all":
        return filteredUsers.all;
      case "interns":
        return filteredUsers.interns;
      case "mentors":
        return filteredUsers.mentors;
      default:
        return filteredUsers.all;
    }
  };

  const currentTabUsers = getCurrentTabUsers();
  const totalPages = getTotalPages(currentTabUsers);
  const paginatedUsers = getPaginatedUsers(currentTabUsers);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const PaginationControls = () => {
    if (totalPages <= 1) return null;

    return (
      <div className="mt-6 flex items-center justify-center gap-4">
        <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={currentPage === 1}>
          <ChevronLeft className="mr-1 h-4 w-4" />
          Previous
        </Button>

        <span className="text-sm text-gray-600 dark:text-gray-400">
          Page {currentPage} of {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
        >
          Next
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    );
  };

  return (
    <main className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <TitleHeader
          title="User Management"
          description="Manage users and their roles within the organization"
          link="/admin/dashboard"
        />
        <div className="flex gap-2">
          <BulkUploadUsersDialog />
          <AddUserDialog />
        </div>
      </div>

      <UserStats usersList={usersList} />

      <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-end gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="pl-10"
          />
        </div>
        <Select value={collegeFilter} onValueChange={(v) => { setCollegeFilter(v); setCurrentPage(1); }}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Colleges" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>All Colleges</SelectItem>
            {colleges?.map((c) => (
              <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={batchFilter} onValueChange={(v) => { setBatchFilter(v); setCurrentPage(1); }}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Batches" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>All Batches</SelectItem>
            {batches?.map((b) => (
              <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={departmentFilter} onValueChange={(v) => { setDepartmentFilter(v); setCurrentPage(1); }}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Departments" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>All Departments</SelectItem>
            {departments?.map((d) => (
              <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
            <X className="h-3.5 w-3.5" />Clear
          </Button>
        )}
        <div className="flex items-center border rounded-md ml-auto">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            className="h-8 w-8 p-0 rounded-r-none"
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "table" ? "default" : "ghost"}
            size="sm"
            className="h-8 w-8 p-0 rounded-l-none"
            onClick={() => setViewMode("table")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Users ({filteredUsers.all.length})</TabsTrigger>
          <TabsTrigger value="mentor-intern">Mentor-Intern Pairs</TabsTrigger>
          <TabsTrigger value="interns">Interns ({filteredUsers.interns.length})</TabsTrigger>
          <TabsTrigger value="mentors">Mentors ({filteredUsers.mentors.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {viewMode === "grid" ? (
            <UserGrid
              usersList={paginatedUsers}
              isLoading={usersLoading}
              showDeleteOption={currentUserRole === "ADMIN"}
            />
          ) : (
            <UserTable usersList={paginatedUsers} isLoading={usersLoading} />
          )}
          <PaginationControls />
        </TabsContent>

        <TabsContent value="mentor-intern" className="mt-6">
          <MentorInternGrid
            mentorInternPairs={mentorInternPairs}
            isLoading={usersLoading}
          />
        </TabsContent>

        <TabsContent value="interns" className="mt-6">
          {viewMode === "grid" ? (
            <UserGrid
              usersList={paginatedUsers}
              isLoading={usersLoading}
              showDeleteOption={currentUserRole === "ADMIN"}
            />
          ) : (
            <UserTable usersList={paginatedUsers} isLoading={usersLoading} />
          )}
          <PaginationControls />
        </TabsContent>

        <TabsContent value="mentors" className="mt-6">
          {viewMode === "grid" ? (
            <UserGrid
              usersList={paginatedUsers}
              isLoading={usersLoading}
              showDeleteOption={currentUserRole === "ADMIN"}
            />
          ) : (
            <UserTable usersList={paginatedUsers} isLoading={usersLoading} />
          )}
          <PaginationControls />
        </TabsContent>

      </Tabs>
    </main>
  );
};

export default UsersPage;
