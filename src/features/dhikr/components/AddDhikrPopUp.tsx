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

import type { ReactNode } from "react";

export function AddDhikrPopUp(): ReactNode {
  const { control, handleSubmit } = useForm<createDhikrType>({
    resolver: zodResolver(createDhikrSchema),
  });

  return (
    <Dialog>
      <form>
        <DialogTrigger
          render={
            <Button
              size={"lg"}
              variant="default"
              className={"p-6 w-max"}
              onClick={() => {
                console.log("add clicked");
              }}
            >
              Add a dhikr
            </Button>
          }
        />
        <DialogContent className="sm:max-w-sm">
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
              render={({ field, fieldState }) => {
                return (
                  <Field>
                    <Label htmlFor="title">Name</Label>
                    <Input
                      id={field.name}
                      placeholder="e.g. SubhanAllah"
                      {...field}
                    />
                  </Field>
                );
              }}
            />

            <Field>
              <Label htmlFor="target-1">Target</Label>
              <Input id="target-1" name="target" placeholder="33" />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
