import api from "./api";

/** Labourer applies for an active farmer labour requirement. */
export const applyForLabourRequirement = (requirementId) =>
  api.post("/labour-hirings/apply", { requirementId });

/** Fetch hiring records for authenticated farmer or labourer. */
export const getMyLabourHirings = (status = "") => {
  const params = status ? { status } : {};
  return api.get("/labour-hirings/my", { params });
};

/** Farmer responds (accept / reject) to a Pending labour application. */
export const respondToLabourHiring = (id, action) =>
  api.patch(`/labour-hirings/${id}/respond`, { action });

/** Either participant cancels a Pending/Accepted hiring. */
export const cancelLabourHiring = (id) =>
  api.patch(`/labour-hirings/${id}/cancel`);

/** Either participant marks Accepted hiring as Completed Pending Confirmation. */
export const initiateLabourCompletion = (id) =>
  api.patch(`/labour-hirings/${id}/initiate-completion`);

/** Second participant confirms completion -> Completed. */
export const confirmLabourCompletion = (id) =>
  api.patch(`/labour-hirings/${id}/confirm-completion`);
