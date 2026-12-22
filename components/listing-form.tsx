'use client';
import { useState } from 'react';
import { saveListing } from '@/app/actions/account';
import { ActionForm, SubmitButton } from './action-form';
import { STATES } from '@/lib/locations';
import { cities } from '@/lib/marketplace';

export type ListingFormValues = {
  id?: string; version?: number; category?: string; title?: string; description?: string; price_type?: string; price?: string;
  condition?: string; state?: string; city?: string; locality?: string; pin_code?: string;
};

export function ListingForm({ categories, initial = {} }: { categories: { slug: string; name: string; condition_applicable: boolean }[]; initial?: ListingFormValues }) {
  const [category, setCategory] = useState(initial.category ?? '');
  const [priceType, setPriceType] = useState(initial.price_type ?? 'fixed');
  const hasCondition = categories.find((c) => c.slug === category)?.condition_applicable ?? true;
  return <ActionForm action={saveListing} hidden={initial.id ? { id: initial.id, version: String(initial.version) } : {}} className="form-fields content-panel">
    <div className="field"><label htmlFor="l-category">Category</label><select id="l-category" name="category" required value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Choose a category</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
    <div className="field"><label htmlFor="l-title">Title</label><input id="l-title" name="title" maxLength={100} defaultValue={initial.title} required /><small>5 to 100 characters. Needed before you submit.</small></div>
    <div className="field"><label htmlFor="l-description">Description</label><textarea id="l-description" name="description" rows={6} maxLength={4000} defaultValue={initial.description} /><small>At least 20 characters before you submit. Do not include your phone number or home address.</small></div>
    <div className="field-row">
      <div className="field"><label htmlFor="l-price-type">Price type</label><select id="l-price-type" name="price_type" value={priceType} onChange={(e) => setPriceType(e.target.value)}><option value="fixed">Fixed price</option><option value="negotiable">Negotiable</option><option value="on_request">Price on request</option></select></div>
      {priceType !== 'on_request' && <div className="field"><label htmlFor="l-price">Price (₹)</label><input id="l-price" name="price" inputMode="decimal" defaultValue={initial.price} /><small>Use 0 to give it away.</small></div>}
      {hasCondition && <div className="field"><label htmlFor="l-condition">Condition</label><select id="l-condition" name="condition" defaultValue={initial.condition}><option value="">Choose</option><option value="new">New</option><option value="used">Used</option></select></div>}
    </div>
    <div className="field-row">
      <div className="field"><label htmlFor="l-state">State or union territory</label><select id="l-state" name="state" defaultValue={initial.state}><option value="">Choose</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="field"><label htmlFor="l-city">City or town</label><input id="l-city" name="city" list="city-suggestions" maxLength={60} defaultValue={initial.city} /><datalist id="city-suggestions">{cities.map((c) => <option key={c} value={c} />)}</datalist></div>
    </div>
    <div className="field-row">
      <div className="field"><label htmlFor="l-locality">Locality (optional)</label><input id="l-locality" name="locality" maxLength={80} defaultValue={initial.locality} /><small>Area only, never your exact address.</small></div>
      <div className="field"><label htmlFor="l-pin">PIN code (optional)</label><input id="l-pin" name="pin_code" inputMode="numeric" maxLength={6} defaultValue={initial.pin_code} /></div>
    </div>
    <div className="form-actions"><SubmitButton>{initial.id ? 'Save changes' : 'Save draft and add photos'}</SubmitButton></div>
  </ActionForm>;
}
