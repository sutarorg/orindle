'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ImagePlus, Info, MapPin, X } from 'lucide-react';
import { categories } from '@/lib/marketplace';
import { formatINR, parseRupees } from '@/lib/billing/money';

type LocalPhoto = { file: File; previewUrl: string };
const steps = ['Choose category', 'Item details', 'Add photos', 'Location & preview'];

export function PostAdWizard() {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [error, setError] = useState('');
  const photosRef = useRef<LocalPhoto[]>([]);
  const selectedCategory = categories.find((item) => item.slug === category);
  const pinCodeInvalid = Boolean(pinCode && !/^\d{6}$/.test(pinCode));

  useEffect(() => () => photosRef.current.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl)), []);

  function updatePhotos(next: LocalPhoto[]) {
    photosRef.current = next;
    setPhotos(next);
  }

  function handlePhotoSelection(files: FileList | null) {
    setError('');
    if (!files?.length) return;
    const chosen = Array.from(files);
    const imageFiles = chosen.filter((file) => file.type.startsWith('image/'));
    const room = Math.max(0, 5 - photos.length);
    const additions = imageFiles.slice(0, room).map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    updatePhotos([...photos, ...additions]);
    if (imageFiles.length !== chosen.length) setError('Some selected files were not identified by the browser as images and were skipped. Server-side file validation is unavailable.');
    else if (chosen.length > room) setError('Only five local previews can be shown. This is a browser-side preview limit, not server-enforced upload validation.');
  }

  function removePhoto(index: number) {
    const removed = photos[index];
    if (removed) URL.revokeObjectURL(removed.previewUrl);
    updatePhotos(photos.filter((_, photoIndex) => photoIndex !== index));
  }

  function movePhoto(index: number, offset: number) {
    const nextIndex = index + offset;
    if (nextIndex < 0 || nextIndex >= photos.length) return;
    const next = [...photos];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    updatePhotos(next);
  }

  function continueStep() {
    setError('');
    if (step === 0 && !category) {
      setError('Choose a category to continue.');
      return;
    }
    if (step === 1) {
      if (!title.trim()) {
        setError('Enter a listing title to continue.');
        return;
      }
      if (title.trim().length > 100) {
        setError('Keep the title to 100 characters or fewer in this local preview. The canonical server limit is not configured.');
        return;
      }
      if (price.trim()) {
        try {
          if (parseRupees(price).amountMinor < 0n) throw new RangeError();
        } catch {
          setError('Enter a non-negative INR amount with no more than two decimal places.');
          return;
        }
      }
    }
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  function goBack() {
    setError('');
    setStep((current) => Math.max(current - 1, 0));
  }

  const displayPrice = (() => {
    if (!price.trim()) return 'Not provided';
    try { return formatINR(parseRupees(price)); } catch { return 'Invalid local value'; }
  })();

  return <section className="post-ad-page">
    <div className="post-ad-heading">
      <div><p className="account-overline">SELLER TOOLS</p><h1>Post an Ad</h1><p>Prepare an advertisement in four short steps. It will not be saved or published.</p></div>
      <span className="post-ad-step-count" aria-live="polite">Step {step + 1} of {steps.length}</span>
    </div>
    <div className="notice post-ad-blocker" role="status"><Info size={19} aria-hidden="true"/><p><strong>Posting is unavailable.</strong> Authentication, listing storage, approved condition/location data, photo upload, moderation and quota enforcement are not connected. Entries and photo previews stay in this page only; nothing is sent or saved.</p></div>

    <ol className="post-ad-stepper" aria-label="Advertisement steps">{steps.map((label, index) => <li key={label} className={index === step ? 'is-current' : index < step ? 'is-complete' : ''} aria-current={index === step ? 'step' : undefined}><span className="post-ad-step-number">{index < step ? <Check size={15} aria-hidden="true"/> : index + 1}</span><span>{label}</span></li>)}</ol>

    <div className="post-ad-card">
      {step === 0 && <section aria-labelledby="wizard-category-heading"><p className="post-ad-overline">STEP 1</p><h2 id="wizard-category-heading">What are you listing?</h2><p className="post-ad-supporting">Choose from ORINDLE’s current browse categories. These category thumbnails are illustrative navigation art, not listing photos.</p><div className="post-ad-category-grid" role="group" aria-label="Choose a category">{categories.map((item) => <button type="button" key={item.slug} className={`post-ad-category ${category === item.slug ? 'is-selected' : ''}`} aria-pressed={category === item.slug} onClick={() => { setCategory(item.slug); setError(''); }}><span className="post-ad-category-image"><Image src={item.image} alt="" fill sizes="(max-width: 680px) 38vw, 140px"/></span><span className="post-ad-category-name">{item.name}</span>{category === item.slug && <Check className="post-ad-category-check" size={17} aria-hidden="true"/>}</button>)}</div><p className="post-ad-data-note">No approved subcategory list is present in this repository, so this preview uses only the shared canonical category slugs.</p></section>}

      {step === 1 && <section aria-labelledby="wizard-details-heading"><p className="post-ad-overline">STEP 2</p><h2 id="wizard-details-heading">Add item details</h2><p className="post-ad-supporting">Use clear, accurate information. These fields remain local to your browser page and have not been checked against a server listing schema.</p><div className="post-ad-fields"><label className="post-ad-field">Listing title <span>Required</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} autoComplete="off" placeholder="A short, factual title"/><small>For this preview only, title input is limited to 120 characters.</small></label><label className="post-ad-field">Description <span>Optional</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} placeholder="Describe the item or opportunity accurately"/><small>Do not include sensitive personal information.</small></label><label className="post-ad-field">Asking price in INR <span>Optional</span><div className="post-ad-price"><span aria-hidden="true">₹</span><input inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0.00" aria-label="Asking price in Indian rupees"/></div><small>Values are parsed as integer paise for preview only; no price is stored.</small></label><div className="post-ad-field"><label htmlFor="listing-condition">Condition</label><select id="listing-condition" value="" disabled><option value="">Unavailable — approved condition values not configured</option></select><small>No database/API condition enum exists here; the wizard will not guess values.</small></div><div className="notice post-ad-inline-note"><Info size={17} aria-hidden="true"/><p>Category-specific attributes are unavailable because no canonical attribute schema exists yet. Category selected: <strong>{selectedCategory?.name ?? 'not selected'}</strong>.</p></div></div></section>}

      {step === 2 && <section aria-labelledby="wizard-photos-heading"><p className="post-ad-overline">STEP 3</p><h2 id="wizard-photos-heading">Add photos</h2><p className="post-ad-supporting">Up to five local image previews can be selected. These files are not uploaded, validated by a server, or attached to a draft.</p><label className="post-ad-upload" htmlFor="listing-photos"><ImagePlus size={24} aria-hidden="true"/><strong>Choose photos</strong><span>Image previews stay on this page only</span><input id="listing-photos" type="file" accept="image/*" multiple onChange={(event) => { handlePhotoSelection(event.target.files); event.currentTarget.value = ''; }}/></label><div className="post-ad-photo-toolbar"><span>{photos.length} local preview{photos.length === 1 ? '' : 's'} · maximum 5 shown</span>{photos.length > 1 && <span>Use the controls to reorder</span>}</div>{photos.length > 0 && <ul className="post-ad-photo-grid" aria-label="Local photo previews">{photos.map((photo, index) => <li className="post-ad-photo-card" key={`${photo.file.name}-${photo.file.lastModified}-${index}`}><div className="post-ad-photo-image"><Image src={photo.previewUrl} alt={`Local preview ${index + 1}: ${photo.file.name}`} fill unoptimized sizes="(max-width: 680px) 42vw, 180px"/></div><span className="post-ad-photo-label">{index === 0 ? 'Cover preview' : `Photo ${index + 1}`} · not uploaded</span><div className="post-ad-photo-actions"><button type="button" onClick={() => movePhoto(index, -1)} disabled={index === 0} aria-label={`Move ${photo.file.name} earlier`}><ArrowLeft size={15}/></button><button type="button" onClick={() => movePhoto(index, 1)} disabled={index === photos.length - 1} aria-label={`Move ${photo.file.name} later`}><ArrowRight size={15}/></button><button type="button" onClick={() => removePhoto(index)} aria-label={`Remove ${photo.file.name}`}><X size={15}/></button></div></li>)}</ul>}<p className="post-ad-data-note">Client-side file selection is not a security check. No actual storage bucket or upload service is configured.</p></section>}

      {step === 3 && <section aria-labelledby="wizard-location-heading"><p className="post-ad-overline">STEP 4</p><h2 id="wizard-location-heading">Set location and preview</h2><p className="post-ad-supporting">Add broad display location only. Do not enter a home address or precise coordinates.</p><div className="notice post-ad-inline-note"><MapPin size={17} aria-hidden="true"/><p>There is no canonical Indian state/city dataset in this project. These are local text fields only; no location will be stored or searchable.</p></div><div className="post-ad-location-fields"><label className="post-ad-field">State <span>Required for this local preview</span><input value={stateName} onChange={(event) => setStateName(event.target.value)} autoComplete="address-level1" placeholder="State"/></label><label className="post-ad-field">City <span>Required for this local preview</span><input value={city} onChange={(event) => setCity(event.target.value)} autoComplete="address-level2" placeholder="City"/></label><label className="post-ad-field">Locality / area <span>Optional</span><input value={locality} onChange={(event) => setLocality(event.target.value)} autoComplete="off" placeholder="Area (optional)"/></label><label className="post-ad-field">PIN code <span>Optional</span><input value={pinCode} onChange={(event) => setPinCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="postal-code" placeholder="6 digits" aria-invalid={pinCodeInvalid} aria-describedby={pinCodeInvalid ? 'post-ad-pin-error' : 'post-ad-pin-help'}/><small id={pinCodeInvalid ? 'post-ad-pin-error' : 'post-ad-pin-help'}>{pinCodeInvalid ? 'Enter all six digits or leave this optional field empty.' : 'Optional; six digits if supplied. This value is local only.'}</small></label></div><div className="post-ad-preview" aria-labelledby="post-ad-preview-title"><p className="post-ad-overline">LOCAL PREVIEW · NOT PUBLISHED</p><h3 id="post-ad-preview-title">{title.trim() || 'Your listing title'}</h3><p className="post-ad-preview-meta">{selectedCategory?.name ?? 'Category not selected'} · {displayPrice} · {[locality, city, stateName].filter(Boolean).join(', ') || 'Location not provided'}</p>{description.trim() && <p>{description}</p>}{photos.length > 0 && <div className="post-ad-preview-photos">{photos.map((photo, index) => <span key={`${photo.file.name}-${photo.file.lastModified}-preview-${index}`}><Image src={photo.previewUrl} alt="" fill unoptimized sizes="88px"/></span>)}</div>}<p className="post-ad-preview-disclaimer">This preview is based on unsaved browser state. It is not a saved draft or a public advertisement.</p></div></section>}

      {error && <p className="post-ad-error" role="alert">{error}</p>}
      <div className="post-ad-actions">{step > 0 ? <button type="button" className="button button-outline" onClick={goBack}><ArrowLeft size={16} aria-hidden="true"/> Back</button> : <span/>}{step < steps.length - 1 ? <button type="button" className="button button-lime" onClick={continueStep}>Continue <ArrowRight size={16} aria-hidden="true"/></button> : <button type="button" className="button button-lime" disabled aria-describedby="post-ad-publish-unavailable">Publish unavailable</button>}</div>
      {step === steps.length - 1 && <p className="post-ad-publish-note" id="post-ad-publish-unavailable">Publishing is disabled until authentication, persisted drafts, verified location/category data, validated storage, server quota enforcement and the moderation workflow are implemented.</p>}
    </div>
  </section>;
}
