import Image from "next/image";

export function TerraLearnAdminIcon() {
  return (
    <Image
      src="/assets/terraSubMark.png"
      alt="TerraLearn"
      width={48}
      height={48}
      className="terralearn-admin-icon"
    />
  );
}

export function TerraLearnAdminLogo() {
  return (
    <Image
      src="/assets/logo.png"
      alt="TerraLearn"
      width={320}
      height={85}
      priority
      className="terralearn-admin-logo"
    />
  );
}