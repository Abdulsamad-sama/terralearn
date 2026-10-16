import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";
import { StatusSelect } from "./status-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function InquiriesPage() {
  await requireRole("ADMIN");
  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING": return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Pending</Badge>;
      case "RESPONDED": return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Responded</Badge>;
      case "ARCHIVED": return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Archived</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inquiries</h1>
        <p className="text-gray-500 mt-1">Manage school and partner inquiries.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sender</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Message Preview</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inquiries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No inquiries yet.
                </TableCell>
              </TableRow>
            ) : (
              inquiries.map((inq) => (
                <TableRow key={inq.id}>
                  <TableCell>
                    <div className="font-medium">{inq.name}</div>
                    <div className="text-xs text-gray-500">{inq.email}</div>
                  </TableCell>
                  <TableCell>{inq.organization}</TableCell>
                  <TableCell className="max-w-50 truncate text-sm text-gray-500">
                    {inq.message}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(inq.status)}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      <StatusSelect inquiryId={inq.id} currentStatus={inq.status} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
