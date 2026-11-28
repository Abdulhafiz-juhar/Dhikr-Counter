import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDhikrSchema, type createDhikrType } from "../api/dhikrApi";

import { useState, type ReactNode } from "react";
import { useDhikr } from "../hook/useDhikr";

export function AddDhikrPopUp(): ReactNode {
  const [open, setOpen] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<createDhikrType>({
    resolver: zodResolver(createDhikrSchema),
    defaultValues: {
      title: "",
      target: undefined,
    },
  });
  const { createDhikr } = useDhikr();

  // Single place that handles opening and closing
  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) reset();
  }

  async function onSubmit(values: createDhikrType) {
    try {
      await createDhikr(values);
      handleOpenChange(false);
    } catch (error) {
      console.error("Failed to create dhikr:", error);
      setError("root", { message: "Couldn't save. Please try again." });
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button size="lg" className="p-6 w-max">
            Add a dhikr
          </Button>
        }
      />
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add a dhikr</DialogTitle>
            <DialogDescription>
              Add new dhikr to your collection
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Controller
              name="title"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <Label htmlFor={field.name}>Name</Label>
                  <Input
                    id={field.name}
                    placeholder="e.g. SubhanAllah"
                    {...field}
                  />
                  {fieldState.error && (
                    <p className="text-sm text-destructive">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />
            <Controller
              name="target"
              control={control}
              render={({ field, fieldState }) => (
                <Field>
                  <Label htmlFor={field.name}>Target</Label>
                  <Input
                    {...field}
                    id={field.name}
                    type="number"
                    placeholder="33"
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === ""
                          ? undefined
                          : e.target.valueAsNumber,
                      )
                    }
                  />
                  {fieldState.error && (
                    <p className="text-sm text-destructive">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
