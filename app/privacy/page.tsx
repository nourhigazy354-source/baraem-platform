import type {Metadata} from "next";
import PrivacyClient from "./PrivacyClient";

export const metadata:Metadata={
  title:"سياسة الخصوصية — منصة براعم إتقان",
  description:"سياسة خصوصية منصة براعم إتقان: ما البيانات التي نجمعها ولماذا، وكيف نحميها.",
};

export default function Privacy(){return <PrivacyClient/>;}
