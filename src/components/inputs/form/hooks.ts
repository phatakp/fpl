import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { BooleanInput } from "./boolean-input";
import { FormErrorMap } from "./error-map";
import { FormSelectInput } from "./form-select-input";
import { FormTextInput } from "./form-text-input";
import { SubmitButton } from "./submit-button";

const { fieldContext, formContext, useFieldContext, useFormContext } =
	createFormHookContexts();

const { useAppForm, withFieldGroup, withForm, useTypedAppFormContext } =
	createFormHook({
		fieldComponents: {
			FormTextInput,
			FormSelectInput,
			BooleanInput,
		},
		formComponents: {
			SubmitButton,
			ErrorMap: FormErrorMap,
		},
		fieldContext,
		formContext,
	});

export {
	useAppForm,
	useFieldContext,
	useFormContext,
	useTypedAppFormContext,
	withFieldGroup,
	withForm,
};
