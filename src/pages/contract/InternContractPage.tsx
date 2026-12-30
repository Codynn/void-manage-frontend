import { personalPlaceholderValues } from "@/lib/contractPlaceholders";
import TitleHeader from "@/components/layout/TitleHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useGetAssignedContract, useSignContract } from "@/services/api/contract.api";
import { useUploadFile } from "@/services/api/documents.api";
import { useGetUserData } from "@/services/api/user.api";
import { FileText, CheckCircle, Clock, Download, Image as ImageIcon, Pen, XCircle } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import ContractPagesPreview, {
  type ContractPagesPreviewHandle,
} from "@/components/contract/ContractPagesPreview";
import { exportNodesAsPdf, exportNodesAsPng } from "@/lib/exportContract";

const STATUS_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
  approved: { icon: <CheckCircle className="w-5 h-5 text-green-500" />, label: "Approved", color: "bg-green-100 text-green-800 border-green-300" },
  rejected: { icon: <XCircle className="w-5 h-5 text-red-500" />, label: "Rejected", color: "bg-red-100 text-red-800 border-red-300" },
  signed: { icon: <Clock className="w-5 h-5 text-blue-500" />, label: "Pending Approval", color: "bg-blue-100 text-blue-800 border-blue-300" },
  pending: { icon: <Clock className="w-5 h-5 text-yellow-500" />, label: "Pending Signature", color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
};

const ContractCard = ({
  contract,
  isActive,
  onClick,
}: {
  contract: any;
  isActive: boolean;
  onClick: () => void;
}) => {
  const status = contract.status || "pending";
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <Card
      className={`cursor-pointer transition-all ${isActive ? "border-primary ring-1 ring-primary" : "hover:shadow-md"}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-1">
          {cfg.icon}
          <h4 className="font-medium text-sm truncate">{contract.model?.title}</h4>
        </div>
        <p className="text-xs text-muted-foreground">{contract.model?.companyName}</p>
        <div className="flex items-center justify-between mt-2">
          <Badge variant="outline" className={`text-xs ${cfg.color}`}>{cfg.label}</Badge>
          {contract.signedAt && (
            <span className="text-[10px] text-muted-foreground">
              Signed {new Date(contract.signedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const InternContractPage = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [pendingSignatures, setPendingSignatures] = useState<Record<string, File | null>>({});
  const [agreedMap, setAgreedMap] = useState<Record<string, boolean>>({});
  const [signingId, setSigningId] = useState<string | null>(null);
  const previewRef = useRef<ContractPagesPreviewHandle>(null);

  const { data: assignedContractData } = useGetAssignedContract();
  const { data: profileData } = useGetUserData();
  const { mutate: signContract, isPending: isSigningPending } = useSignContract();
  const { mutateAsync: uploadFile, isPending: isUploadingSignature } = useUploadFile();

  const contracts: any[] = assignedContractData?.items || [];
  const contractInstance = contracts[activeIdx];
  const contractTemplate = contractInstance?.model;
  const contractStatus = contractInstance?.status || "pending";
  const canSign = contractStatus === "pending" || contractStatus === "rejected";
  const isApproved = contractStatus === "approved";
  const instanceId = contractInstance?._id;

  const pendingSignature = instanceId ? pendingSignatures[instanceId] || null : null;
  const agreedToTerms = instanceId ? agreedMap[instanceId] || false : false;

  const pendingSignaturePreviewUrl = useMemo(
    () => (pendingSignature ? URL.createObjectURL(pendingSignature) : undefined),
    [pendingSignature]
  );

  const placeholderValues = contractInstance
    ? {
        username: profileData?.username,
        userEmail: profileData?.email,
        ...personalPlaceholderValues(profileData),
        department:
          typeof profileData?.department === "string"
            ? undefined
            : profileData?.department?.name,
        ...contractInstance.placeholderValues,
        signatureImage: canSign ? pendingSignaturePreviewUrl : contractInstance.signatureFileUrl?.url,
        signedAtDate: contractInstance.signedAt
          ? new Date(contractInstance.signedAt).toLocaleDateString()
          : undefined,
      }
    : {};

  const handleSignContract = async () => {
    if (!pendingSignature) {
      toast.error("Please attach your signature first");
      return;
    }
    if (!agreedToTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }
    if (!instanceId) {
      toast.error("Contract instance not found");
      return;
    }

    setSigningId(instanceId);
    try {
      const formData = new FormData();
      formData.append("file", pendingSignature);
      const uploadedFile = await uploadFile(formData);

      signContract(
        { instanceId, signatureFileId: uploadedFile._id, agreedToTerms },
        {
          onSuccess: () => setSigningId(null),
          onError: () => setSigningId(null),
        }
      );
    } catch {
      setSigningId(null);
    }
  };

  const handleDownload = async (type: "pdf" | "png") => {
    const nodes = previewRef.current?.getPageNodes();
    if (!nodes?.length) return;
    const filename = `${contractTemplate?.title || "contract"}.${type}`;
    try {
      if (type === "pdf") {
        await exportNodesAsPdf(nodes, filename);
      } else {
        await exportNodesAsPng(nodes, filename);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate download. Please try again.");
    }
  };

  const isSigning = signingId === instanceId || isSigningPending || isUploadingSignature;

  if (!contracts.length) {
    return (
      <main className="p-6 space-y-6">
        <TitleHeader title="My Contracts" description="Review and sign your contracts" />
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <FileText className="w-10 h-10 mx-auto mb-3" />
            No contract has been assigned to you yet.
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <TitleHeader title="My Contracts" description="Review and sign your contracts" />

      {/* Contract list + detail layout */}
      <div className={contracts.length > 1 ? "grid grid-cols-1 lg:grid-cols-4 gap-6" : ""}>
        {/* Sidebar: list of contracts (only when multiple) */}
        {contracts.length > 1 && (
          <div className="lg:col-span-1 space-y-3">
            {contracts.map((c: any, i: number) => (
              <ContractCard
                key={c._id}
                contract={c}
                isActive={i === activeIdx}
                onClick={() => setActiveIdx(i)}
              />
            ))}
          </div>
        )}

        {/* Main content */}
        <div className={contracts.length > 1 ? "lg:col-span-3 space-y-6" : "space-y-6"}>
          {/* Status card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {contractTemplate?.title} - {contractTemplate?.companyName}
              </CardTitle>
              <CardDescription>Please review the contract below before signing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
                <div className="flex items-center gap-3">
                  {(STATUS_CONFIG[contractStatus] || STATUS_CONFIG.pending).icon}
                  <div>
                    <p className="font-medium">
                      {contractStatus === "approved"
                        ? "Contract Approved"
                        : contractStatus === "rejected"
                        ? "Contract Rejected - Please Resubmit"
                        : contractStatus === "signed"
                        ? "Contract Signed - Pending Approval"
                        : "Pending Signature"}
                    </p>
                    <p className="text-gray-800 text-sm">
                      {contractStatus === "pending" || contractStatus === "rejected"
                        ? "Please review and sign the contract to proceed"
                        : contractInstance.signedAt &&
                          `Signed on ${new Date(contractInstance.signedAt).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                {contractStatus !== "pending" && (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => handleDownload("png")}>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Image
                    </Button>
                    <Button variant="outline" onClick={() => handleDownload("pdf")}>
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                )}
              </div>

              {contractStatus === "rejected" && contractInstance.rejectionMessage && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-800">Reason for rejection</p>
                  <p className="mt-1 text-sm text-red-700">{contractInstance.rejectionMessage}</p>
                </div>
              )}

              {!isApproved && contractStatus !== "pending" && (
                <p className="text-xs text-muted-foreground">
                  This contract is not yet verified by admin - downloads carry a "NOT VERIFIED" watermark
                  until it's approved.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Contract Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Contract Preview</CardTitle>
              <CardDescription>
                {canSign
                  ? "Click the signature area below to attach your signature"
                  : "Your signed contract"}
              </CardDescription>
            </CardHeader>
            <CardContent onContextMenu={(e) => !isApproved && e.preventDefault()}>
              <div className={!isApproved && contractStatus !== "pending" ? "select-none" : undefined}>
                <ContractPagesPreview
                  ref={previewRef}
                  pages={contractInstance?.pagesOverride ?? contractTemplate?.pages ?? []}
                  mode="fill"
                  values={placeholderValues}
                  watermark={!isApproved && contractStatus !== "pending"}
                  onImageSelect={
                    canSign
                      ? (_key, file) =>
                          setPendingSignatures((prev) => ({ ...prev, [instanceId]: file }))
                      : undefined
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Sign section */}
          {canSign && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pen className="w-5 h-5" />
                  Confirm & Sign
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      checked={agreedToTerms}
                      onCheckedChange={(checked) =>
                        setAgreedMap((prev) => ({ ...prev, [instanceId]: checked as boolean }))
                      }
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <Label
                        className="text-sm font-medium leading-relaxed cursor-pointer text-blue-900"
                        onClick={() =>
                          setAgreedMap((prev) => ({ ...prev, [instanceId]: !agreedToTerms }))
                        }
                      >
                        I confirm that I have carefully read and understood all terms and conditions of
                        this contract, and I agree to be legally bound by them.
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-300">
                  <div className="text-sm text-gray-600">
                    {!pendingSignature && !agreedToTerms && "Please attach your signature and agree to terms"}
                    {pendingSignature && !agreedToTerms && "Please agree to the terms to continue"}
                    {!pendingSignature && agreedToTerms && "Please attach your signature to continue"}
                    {pendingSignature && agreedToTerms && "Ready to sign your contract"}
                  </div>
                  <Button
                    onClick={handleSignContract}
                    disabled={!pendingSignature || !agreedToTerms || isSigning}
                    className="bg-black hover:bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {isSigning ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Signing...
                      </>
                    ) : (
                      <>
                        <Pen className="w-4 h-4 mr-2" />
                        {contractStatus === "rejected" ? "Resubmit" : "Sign Contract"}
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
};

export default InternContractPage;
