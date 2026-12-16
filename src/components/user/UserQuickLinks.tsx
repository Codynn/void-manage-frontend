import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LinkIcon, ExternalLink, Plus, Trash2, LoaderCircle } from "lucide-react";
import { useGetUserData } from "@/services/api/user.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import API from "@/services/axiosInstance";
import toast from "react-hot-toast";

interface UserQuickLinksProps {
  linksList: {
    items: Array<{
      _id: string;
      url: string;
      title: string;
      category: string;
    }>;
  };
  userId?: string;
}

const UserQuickLinks = ({ linksList, userId }: UserQuickLinksProps) => {
  const { data: currentUser } = useGetUserData();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "MENTOR";
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; url: string; category: string; assignedTo: string[]; visibleToInterns: boolean }) => {
      const response = await API.post("/links", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Link added");
      queryClient.invalidateQueries({ queryKey: ["links", "intern", userId] });
      queryClient.invalidateQueries({ queryKey: ["my-links"] });
      setOpen(false);
      setTitle("");
      setUrl("");
      setCategory("");
    },
    onError: () => toast.error("Failed to add link"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await API.delete(`/links/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Link removed");
      queryClient.invalidateQueries({ queryKey: ["links", "intern", userId] });
      queryClient.invalidateQueries({ queryKey: ["my-links"] });
    },
    onError: () => toast.error("Failed to remove link"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url || !category || !userId) return;
    createMutation.mutate({
      title,
      url,
      category,
      assignedTo: [userId],
      visibleToInterns: false,
    });
  };

  return (
    <Card className="border-0 shadow-sm gap-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <LinkIcon className="h-4 w-4 text-gray-600" />
          Quick Links
          {linksList?.items?.length > 0 && (
            <Badge variant="secondary" className="ml-1 text-xs">
              {linksList?.items?.length}
            </Badge>
          )}
          {canManage && userId && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="ml-auto h-6 w-6 p-0">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Link</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Trello Board" required />
                  </div>
                  <div className="space-y-2">
                    <Label>URL</Label>
                    <Input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." required />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GITHUB">GitHub</SelectItem>
                        <SelectItem value="LINKEDIN">LinkedIn</SelectItem>
                        <SelectItem value="PORTFOLIO">Portfolio</SelectItem>
                        <SelectItem value="DOCUMENT">Document</SelectItem>
                        <SelectItem value="TRELLO">Trello</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                    {createMutation.isPending ? <LoaderCircle className="h-4 w-4 animate-spin mr-2" /> : null}
                    Add Link
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {linksList && linksList?.items?.length > 0 ? (
          <div className="space-y-1">
            {linksList.items.map((link: any) => (
              <div key={link._id} className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-between h-auto p-2 text-xs"
                  asChild
                >
                  <Link to={link?.url} target="_blank" rel="noopener noreferrer">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
                        <ExternalLink className="w-3 h-3 text-gray-600" />
                      </div>
                      <div className="text-left min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {link?.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate">
                          {link?.category?.toLowerCase()}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="w-3 h-3 text-gray-400 flex-shrink-0" />
                  </Link>
                </Button>
                {canManage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (window.confirm(`Remove "${link.title}"?`)) {
                        deleteMutation.mutate(link._id);
                      }
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500 dark:text-gray-400">
            <LinkIcon className="w-6 h-6 mx-auto mb-1" />
            <p className="text-xs">No links available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserQuickLinks;
