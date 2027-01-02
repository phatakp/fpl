import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useModal } from "#/components/modal";
import { errorToast, successToast } from "#/components/toast";
import { activateTournament, addTournament } from "./tournaments.functions";
import { TOURNAMENT_KEY } from "./tournaments.queries";

export const useCreateTournament = () => {
	const queryClient = useQueryClient();
	const { modalId, closeModal } = useModal();
	return useMutation({
		mutationFn: addTournament,
		onError: (error) => {
			errorToast(error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: TOURNAMENT_KEY.all,
			});

			closeModal(modalId);
			successToast(`Tournament created successfully`);
		},
	});
};

export const useActivateTournament = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: activateTournament,
		onError: (error) => {
			errorToast(error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: TOURNAMENT_KEY.all,
			});

			successToast(`Tournament activated successfully`);
		},
	});
};
