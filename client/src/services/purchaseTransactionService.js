import api from "./api";

/** Farmer initiates a crop purchase request from a dealer's active requirement. */
export const createPurchaseTransaction = (data) =>
  api.post("/purchase-transactions", data);

/** Fetch purchase transactions for authenticated farmer or dealer. */
export const getMyPurchaseTransactions = (status = "") => {
  const params = status ? { status } : {};
  return api.get("/purchase-transactions/my", { params });
};

/** Dealer accepts or rejects a Pending purchase request. */
export const respondToPurchaseTransaction = (id, data) =>
  api.patch(`/purchase-transactions/${id}/respond`, data);

/** Either participant cancels a Pending/Accepted purchase transaction. */
export const cancelPurchaseTransaction = (id) =>
  api.patch(`/purchase-transactions/${id}/cancel`);

/** Either participant marks Accepted purchase as Completed Pending Confirmation. */
export const initiatePurchaseCompletion = (id) =>
  api.patch(`/purchase-transactions/${id}/initiate-completion`);

/** Second participant confirms purchase completion -> Completed. */
export const confirmPurchaseCompletion = (id) =>
  api.patch(`/purchase-transactions/${id}/confirm-completion`);
