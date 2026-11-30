import { useEffect, useState } from 'react';
import { Briefcase, Check, Home, MapPin, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { Button, DefaultBadge, Dialog, DialogContent } from '@/components/ui';
import { cn } from '@/lib/utils';
import AddressFormDrawer from '../AddressFormDrawer';

function useIsPhone() {
    const query = '(max-width: 640px)';
    const [isPhone, setIsPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const update = () => setIsPhone(mq.matches);
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);
    return isPhone;
}


export const AddressModal = ({
    show,
    onHide,
    addresses = [],
    selectedAddress,
    onSelectAddress,
    onSaveAddress,
    onDeleteAddress,
    customerProfile,
}) => {
    const isPhone = useIsPhone();
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    // Close the picker first, then slide the address drawer in.
    const openForm = (address = null) => {
        setEditing(address);
        onHide?.();
        setFormOpen(true);
    };

    const handleDelete = (addressId) => {
        if (window.confirm('Delete this address?')) onDeleteAddress?.(addressId);
    };

    const sorted = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

    return (
        <>
            <Dialog open={!!show} onOpenChange={(open) => !open && onHide?.()}>
                <DialogContent
                    side={isPhone ? 'bottom' : 'center'}
                    title="Where should we deliver?"
                    description={addresses.length ? 'Choose a saved address or add a new one' : 'Add an address to continue'}
                    className={cn(isPhone ? 'max-h-[90dvh]' : 'max-w-2xl')}
                >
                    <ul className="m-0 grid list-none gap-3 p-0">
                        {sorted.map((address) => {
                            const selected = selectedAddress?.id === address.id;
                            const type = address.addressType || (address.companyName ? 'work' : 'home');
                            const TypeIcon = type === 'work' ? Briefcase : Home;
                            return (
                                <li
                                    key={address.id}
                                    className={cn(
                                        'relative rounded-xl border bg-white p-4 pt-5 transition-colors',
                                        selected ? 'border-primary bg-primary-subtle/70 ring-1 ring-primary' : 'border-black/[0.08] hover:border-primary/40'
                                    )}
                                >
                                    {address.isDefault && <DefaultBadge variant="ribbon" />}
                                    <div className="mb-2 flex items-center gap-2.5 pr-24">
                                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary/20 bg-white text-primary">
                                            <TypeIcon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="m-0 truncate text-[0.9375rem] font-semibold text-black">{address.name}</p>
                                            <p className="m-0 text-[0.6875rem] font-medium tracking-[0.12em] text-black uppercase">{type}</p>
                                        </div>
                                    </div>
                                    <address className="text-sm leading-relaxed font-light break-words text-black not-italic">
                                        <span className="block">{address.addressLine}</span>
                                        <span className="block">{[address.locality, address.city].filter(Boolean).join(', ')}</span>
                                        <span className="block">{[address.state, address.pincode].filter(Boolean).join(' - ')}</span>
                                    </address>
                                    <p className="m-0 mt-2 inline-flex items-center gap-1.5 text-sm text-black">
                                        <Phone className="size-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                                        +91 {address.phone}
                                    </p>

                                    <div className="mt-3 flex items-center gap-2 border-t border-black/[0.06] pt-3">
                                        <Button
                                            size="sm"
                                            variant={selected ? 'secondary' : 'primary'}
                                            onClick={() => { onSelectAddress?.(address); onHide?.(); }}
                                        >
                                            {selected ? <><Check aria-hidden="true" />Delivering here</> : 'Deliver here'}
                                        </Button>
                                        <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={`Edit address for ${address.name}`} onClick={() => openForm(address)}>
                                            <Pencil aria-hidden="true" />
                                        </Button>
                                        {!address.isDefault && onDeleteAddress && (
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Delete address for ${address.name}`}
                                                className="hover:bg-destructive-soft hover:text-destructive"
                                                onClick={() => handleDelete(address.id)}
                                            >
                                                <Trash2 aria-hidden="true" />
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    <button
                        type="button"
                        onClick={() => openForm(null)}
                        className={cn(
                            'flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary-subtle/60 py-3.5 text-sm font-semibold text-black transition-colors hover:border-primary',
                            addresses.length > 0 && 'mt-3'
                        )}
                    >
                        <span className="grid size-6 place-items-center rounded-full bg-primary text-white">
                            <Plus className="size-3.5" aria-hidden="true" />
                        </span>
                        Add a new address
                    </button>
                    {addresses.length === 0 && (
                        <p className="m-0 mt-3 flex items-center justify-center gap-1.5 text-xs font-light text-black">
                            <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                            You have no saved addresses yet
                        </p>
                    )}
                </DialogContent>
            </Dialog>

            <AddressFormDrawer
                open={formOpen}
                onOpenChange={setFormOpen}
                address={editing}
                defaults={{
                    name: customerProfile?.username || customerProfile?.name || '',
                    phone: customerProfile?.contactNumber || '',
                }}
                onSubmit={(form) => onSaveAddress?.(editing?.id ? { ...form, id: editing.id } : form)}
            />
        </>
    );
};

export default AddressModal;
