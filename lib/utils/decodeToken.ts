import { jwtDecode } from "jwt-decode";

type TokenProps = {
  collectionId: string;
  id: string;
  exp: number;
  refreshable: boolean;
  type: string;
};

export const decodedToken = (token: string): TokenProps | null => {
  const decodedToken = jwtDecode<TokenProps>(token);
  if (!decodedToken) {
    console.error("Failed to decode token");
    return null;
  }
  return decodedToken;
};
