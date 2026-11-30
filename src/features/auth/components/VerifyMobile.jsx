import React from "react";
import Content from "./verify-mobile/Content";
import { useDocumentMeta } from "../../../utils/meta/useMeta";

const VerifyMobile = () => {
    useDocumentMeta({ title: "BMG | Verify mobile number", description: "#" });
    return <Content />;
};

export default VerifyMobile;
