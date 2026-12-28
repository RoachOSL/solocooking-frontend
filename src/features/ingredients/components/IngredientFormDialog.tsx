/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { ImagePlus } from 'lucide-react'
import { Field, FormError } from '@/shared/components/Field'
import { Button, buttonVariants } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { FIELD_SHELL, Input } from '@/shared/components/ui/input'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import { INGREDIENT_NAME_MAX_LENGTH } from '@/shared/lib/ingredients/normalizeName'
import { UNITS } from '@/shared/lib/units'
import { cn } from '@/shared/lib/utils'
import { useIngredientForm } from './useIngredientForm'

interface IngredientFormDialogProps {
  isOpen: boolean
  onClose: () => void
  ingredient?: IngredientDTO
  initialName?: string
}

export function IngredientFormDialog({
  isOpen,
  onClose,
  ingredient,
  initialName = '',
}: IngredientFormDialogProps) {
  const form = useIngredientForm({ ingredient, initialName, onClose })
  const isEditing = ingredient !== undefined
  const submitLabel = isEditing ? 'Save changes' : 'Add ingredient'

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(isNextOpen) => {
        if (!isNextOpen && !form.isSaving) {
          onClose()
        }
      }}
    >
      <DialogContent showCloseButton={!form.isSaving}>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit ingredient' : 'New ingredient'}
          </DialogTitle>
          <DialogDescription>
            The catalog stores a name today. The rest is laid out for when it
            stores more.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.submit} className="space-y-5">
          <Field
            id="ingredient-name"
            label="Name"
            error={form.errors.name?.message}
            hint={form.savedName && `Saved as ${form.savedName}`}
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                maxLength={INGREDIENT_NAME_MAX_LENGTH}
                autoFocus
                placeholder="Smoked paprika"
                {...form.register('name')}
              />
            )}
          </Field>

          <Field
            id="ingredient-photo"
            label="Photo"
            isComingSoon
            hint="Previewed here only — the catalog has nowhere to store it yet."
          >
            {(controlProps) => (
              <div className="relative flex items-center gap-4">
                <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                  {form.photoUrl ? (
                    <img
                      src={form.photoUrl}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImagePlus
                      aria-hidden
                      className="size-6 text-muted-foreground"
                    />
                  )}
                </div>
                <input
                  {...controlProps}
                  type="file"
                  accept="image/*"
                  className="peer sr-only"
                  onChange={(event) =>
                    form.changePhoto(event.target.files?.[0])
                  }
                />
                <label
                  htmlFor={controlProps.id}
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'sm' }),
                    'cursor-pointer peer-focus-visible:border-ring peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring',
                  )}
                >
                  Choose photo
                </label>
              </div>
            )}
          </Field>

          <Field
            id="ingredient-unit"
            label="Default unit"
            isComingSoon
            hint="Recipes carry their own unit per ingredient. This would only preselect it."
          >
            {(controlProps) => (
              <select {...controlProps} className={FIELD_SHELL}>
                <option value="">No default</option>
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <FormError message={form.errors.root?.message} />

          <DialogFooter>
            {isEditing && (
              <Button
                type="button"
                variant={form.isConfirmingDelete ? 'destructive' : 'outline'}
                className="sm:mr-auto"
                disabled={form.isSaving}
                onClick={form.deleteIngredient}
              >
                {form.isConfirmingDelete ? 'Confirm delete' : 'Delete'}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={form.isSaving}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!form.canSave}>
              {form.isSaving ? 'Saving…' : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
