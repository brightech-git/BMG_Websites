import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Briefcase, Home, MapPin, Pencil, Phone, Plus, Star, Trash2 } from "lucide-react";
import { Alert, Button, DefaultBadge, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";
import {
  useAddressesByCustomer,
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
} from "../../../../address/hooks/address/useAddress";
import AddressFormDrawer from "../../../../address/components/AddressFormDrawer";

import AccountSectionHeader from "../AccountSectionHeader";

const AddressManager = () => {
  const user = useSelector((state) => state.user.user);
  const customerId = user?.id;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);

  const { data: addresses = [], isLoading, isError, refetch } = useAddressesByCustomer(customerId);
  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();
  const deleteMutation = useDeleteAddress();

  const saveAddress = async (form) => {
    const payload = { ...form, customerId };
    if (editing?.id) await updateMutation.mutateAsync({ id: editing.id, address: payload });
    else await createMutation.mutateAsync(payload);
    await refetch();
  };

  const handleSetDefault = async (id) => {
    try {
      await Promise.all(
        addresses
          .filter(a => a.id !== id && a.isDefault)
          .map(a => updateMutation.mutateAsync({ id: a.id, address: { ...a, isDefault: false } }))
      );
      const addr = addresses.find(a => a.id === id);
      if (!addr?.isDefault) {
        await updateMutation.mutateAsync({ id, address: { ...addr, isDefault: true } });
      }
      refetch();
    } catch {
      setError("Failed to set default address");
    }
  };

  const handleDelete = async (id) => {
    if (addresses.length <= 1) {
      setError("You must have at least one address");
      return;
    }
    if (!window.confirm("Delete this address?")) return;

    try {
      await deleteMutation.mutateAsync(id);
      refetch();
    } catch {
      setError("Failed to delete address");
    }
  };

  const saving = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  function openAddress(address) {
    setError(null);
    setEditing(address || null);
    setIsFormOpen(true);
  }

  const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  return (
    <div className="overflow-hidden rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_color-mix(in_srgb,var(--color-primary)_45%,transparent)]">
      <AccountSectionHeader
        icon={MapPin}
        title="Saved addresses"
        description={addresses.length ? `${addresses.length} saved for faster checkout` : "Save addresses for faster checkout"}
        className="rounded-none border-0 border-b border-black/[0.06] shadow-none"
      >
        <Button size="sm" disabled={!customerId || saving} onClick={() => openAddress()}>
          <Plus aria-hidden="true" />
          Add address
        </Button>
      </AccountSectionHeader>

      <div className="p-4 sm:p-5">
        {error && <Alert variant="error" className="mb-4">{error}</Alert>}

        {!customerId || isLoading || isError || addresses.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-xl border border-dashed border-primary/30 bg-primary-subtle/60 px-4 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-white text-primary shadow-sm">
              {isLoading ? <Spinner /> : <MapPin className="size-5" strokeWidth={1.75} aria-hidden="true" />}
            </span>
            <p role="status" className="m-0 font-semibold text-black">
              {!customerId ? "Sign in to manage addresses" : isLoading ? "Loading addresses" : isError ? "We couldn't load your addresses" : "No saved addresses yet"}
            </p>
            {isError && <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>}
            {!isLoading && !isError && customerId && (
              <Button size="sm" onClick={() => openAddress()}><Plus aria-hidden="true" />Add your first address</Button>
            )}
          </div>
        ) : (
          <ul className="m-0 grid list-none gap-4 p-0 xl:grid-cols-2">
            {sorted.map((address) => {
              const type = address.addressType || (address.companyName ? "work" : "home");
              const TypeIcon = type === "work" ? Briefcase : Home;
              return (
                <li
                  key={address.id}
                  className={cn(
                    "relative flex min-w-0 flex-col rounded-xl border bg-white p-4 pt-5 transition-shadow sm:p-5",
                    address.isDefault
                      ? "border-primary/40 bg-gradient-to-br from-primary-subtle to-white shadow-[0_10px_30px_-18px_color-mix(in_srgb,var(--color-primary)_90%,transparent)]"
                      : "border-black/[0.08] hover:shadow-[0_10px_30px_-20px_rgb(0_0_0/0.35)]"
                  )}
                >
                  {address.isDefault && <DefaultBadge variant="ribbon" />}

                  <div className="mb-3 flex items-center gap-2.5 pr-24">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/20 bg-white text-primary">
                      <TypeIcon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-[0.9375rem] font-semibold text-black">{address.name}</p>
                      <p className="m-0 text-[0.6875rem] font-medium tracking-[0.12em] text-black uppercase">{type}</p>
                    </div>
                  </div>

                  <address className="flex-1 text-sm leading-relaxed font-light break-words text-black not-italic">
                    {address.companyName && <span className="block font-medium">{address.companyName}</span>}
                    <span className="block">{address.addressLine}</span>
                    <span className="block">{[address.locality, address.city].filter(Boolean).join(", ")}</span>
                    <span className="block">{[address.state, address.pincode].filter(Boolean).join(" - ")}</span>
                    {address.landmark && <span className="block">Landmark: {address.landmark}</span>}
                    {address.gstNumber && <span className="block">GST: {address.gstNumber}</span>}
                  </address>

                  <p className="m-0 mt-3 inline-flex items-center gap-1.5 text-sm text-black">
                    <Phone className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    +91 {address.phone}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-3">
                    <Button variant="outline" size="sm" disabled={saving} onClick={() => openAddress(address)}>
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    {!address.isDefault && (
                      <Button variant="ghost" size="sm" disabled={saving} onClick={() => handleSetDefault(address.id)}>
                        <Star aria-hidden="true" />
                        Set as default
                      </Button>
                    )}
                    {addresses.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={saving}
                        onClick={() => handleDelete(address.id)}
                        aria-label={`Delete address for ${address.name}`}
                        className="ml-auto hover:bg-destructive-soft hover:text-destructive"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AddressFormDrawer
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        address={editing}
        defaults={{ name: user?.username || "", phone: user?.contactNumber || "" }}
        onSubmit={saveAddress}
      />
    </div>
  );
};

export default AddressManager;
