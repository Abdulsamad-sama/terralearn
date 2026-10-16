import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function SubscribersPage() {
  await requireRole("ADMIN");
  const [subscribers, waitlist] = await Promise.all([
    prisma.subscriber.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.waitlistEntry.findMany({
      orderBy: { createdAt: "desc" },
    })
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audience</h1>
        <p className="text-gray-500 mt-1">Manage newsletter subscribers and waitlist entries.</p>
      </div>

      <Tabs defaultValue="newsletter" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="newsletter">Newsletter ({subscribers.length})</TabsTrigger>
          <TabsTrigger value="waitlist">Waitlist ({waitlist.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="newsletter">
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscribers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      No subscribers yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  subscribers.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">{sub.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{sub.source || "Unknown"}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="waitlist">
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Intended Role</TableHead>
                  <TableHead className="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {waitlist.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No waitlist entries yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  waitlist.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">{entry.name}</TableCell>
                      <TableCell>{entry.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{entry.role}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
