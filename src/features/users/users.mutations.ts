import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useModal } from "#/components/modal";
import { errorToast, successToast } from "#/components/toast";
import { PREDICTION_KEY } from "#/features/predictions/predictions.queries";
import { createProfile, updateIsPaid, updateProfile } from "./users.functions";
import { USER_KEY } from "./users.queries";

export const useCreateProfile = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: createProfile,
		onError: (error) => {
			errorToast(error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: USER_KEY.all,
			});
			queryClient.invalidateQueries({
				queryKey: PREDICTION_KEY.all,
			});

			successToast(`Profile created successfully`);
		},
	});
};

export const useUpdatePaid = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateIsPaid,
		onError: (error) => {
			errorToast(error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: USER_KEY.all,
			});

			successToast(`Profile updated successfully`);
		},
	});
};

export const useUpdateProfile = () => {
	const { modalId, closeModal } = useModal();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateProfile,
		onError: (error) => {
			errorToast(error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: USER_KEY.all,
			});
			queryClient.invalidateQueries({
				queryKey: PREDICTION_KEY.all,
			});
			closeModal(modalId);
			successToast(`Profile updated successfully`);
		},
	});
};
