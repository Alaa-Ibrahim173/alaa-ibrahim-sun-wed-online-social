
import { z } from "zod";

export const updateUserSchema = z.object({
    name: z.string()
        .min(3)
        .max(50)
        .optional(),

    phone: z.string()
        .regex(
            /^(\+20|0020|0)?1[0125][0-9]{8}$/,
            "Invalid Egyptian phone number"
        )
        .optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required",
    }
);

export type UpdateUserDTO = z.infer<
    typeof updateUserSchema
>;
