"use client";

import * as React from "react";
import type { Product } from "@prisma/client";
import { deleteProduct, saveProduct, type ProductActionState } from "@/app/actions/product-actions";
import { SubmitButton } from "@/app/admin/SubmitButton";
import { ui } from "@/app/admin/ui";

const initialState: ProductActionState = { ok: false, message: "" };

export function ProductForm({ product }: { product?: Product }) {
  const [state, saveAction] = React.useActionState(saveProduct, initialState);
  const [deleteState, deleteAction] = React.useActionState(deleteProduct, initialState);
  const id = React.useId();
  const message = deleteState.message || state.message;
  const isError = deleteState.message ? !deleteState.ok : !state.ok;

  return (
    <div className="border-t border-neutral-200 p-4 md:p-6">
      <form action={saveAction} className="grid gap-4 md:grid-cols-2">
        {product ? <input type="hidden" name="productId" value={product.id} /> : null}
        <div>
          <label htmlFor={`${id}-name`} className={ui.label}>Naziv</label>
          <input id={`${id}-name`} name="name" defaultValue={product?.name} className={ui.input} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor={`${id}-price`} className={ui.label}>Cena u evrima</label>
            <input id={`${id}-price`} name="price" inputMode="decimal" defaultValue={product ? (product.priceCents / 100).toFixed(2) : undefined} className={ui.input} required />
          </div>
          <div>
            <label htmlFor={`${id}-category`} className={ui.label}>Kategorija</label>
            <select id={`${id}-category`} name="category" defaultValue={product?.category ?? "APPAREL"} className={ui.input}>
              <option value="APPAREL">Odeća</option>
              <option value="ACCESSORIES">Aksesoari</option>
              <option value="STICKERS">Nalepnice</option>
            </select>
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor={`${id}-image`} className={ui.label}>Adresa slike</label>
          <input id={`${id}-image`} name="imageUrl" placeholder="https://..." defaultValue={product?.imageUrl} className={ui.input} required />
        </div>
        <div className="md:col-span-2">
          <label htmlFor={`${id}-description`} className={ui.label}>Opis (najmanje 10 slova)</label>
          <textarea id={`${id}-description`} name="description" rows={4} defaultValue={product?.description} className={ui.input} required minLength={10} />
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="h-5 w-5 accent-black" />
          Vidljiv u prodavnici
        </label>
        <div className="flex items-center md:justify-end">
          <SubmitButton className={ui.primary}>{product ? "Sačuvaj izmene" : "Dodaj proizvod"}</SubmitButton>
        </div>
      </form>

      <p role="status" className={`text-sm ${message ? "mt-4" : ""} ${isError ? "text-red-700" : "text-emerald-800"}`}>
        {message}
      </p>

      {product ? (
        <form action={deleteAction} className="mt-4 border-t border-neutral-200 pt-4">
          <input type="hidden" name="productId" value={product.id} />
          <SubmitButton className={ui.dangerQuiet} pendingLabel="Brišem..." confirmText={`Obrisati „${product.name}“? Ovo ne može da se vrati.`}>
            Obriši proizvod
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}
