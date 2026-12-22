'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { changeImage } from '@/app/actions/account';
import { ActionForm, SubmitButton } from './action-form';

export function PhotoManager({ listingId, images }: { listingId: string; images: { id: string }[] }) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function upload(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []).slice(0, 5 - images.length);
    if (!files.length) return;
    setBusy(true);
    let done = 0, problem = '';
    for (const file of files) {
      setStatus(`Uploading photo ${done + 1} of ${files.length}…`);
      if (file.size > 8 * 1024 * 1024) { problem = `${file.name} is larger than 8 MB.`; continue; }
      const body = new FormData();
      body.set('photo', file);
      try {
        const response = await fetch(`/api/listings/${listingId}/images`, { method: 'POST', body });
        const result = (await response.json()) as { message?: string };
        if (response.ok) done++; else problem = result.message ?? 'Upload failed.';
      } catch { problem = 'Upload failed. Check your connection and try again.'; }
    }
    input.value = '';
    setBusy(false);
    setStatus(`${done} photo${done === 1 ? '' : 's'} uploaded.${problem ? ` ${problem}` : ''}`);
    router.refresh();
  }
  return <section className="content-panel" aria-labelledby="photos-title">
    <h2 id="photos-title">Photos ({images.length} of 5)</h2>
    <ul className="photo-grid">{images.map((image, index) => <li key={image.id}>
      <img src={`/media/${image.id}?thumb=1`} alt={`Photo ${index + 1}${index === 0 ? ', cover' : ''}`} width={240} height={180} />
      <ActionForm action={changeImage} hidden={{ image: image.id }} className="inline-actions">
        {index === 0 ? <span className="status-chip">Cover</span> : <SubmitButton className="button button-outline button-small" name="op" value="cover">Make cover</SubmitButton>}
        <SubmitButton className="button button-outline button-small" name="op" value="remove">Remove</SubmitButton>
      </ActionForm>
    </li>)}</ul>
    {images.length < 5 && <div className="field"><label htmlFor="photo-input">Add photos (JPEG, PNG or WebP, up to 8 MB each)</label><input id="photo-input" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} onChange={(e) => upload(e.currentTarget)} /></div>}
    <p role="status" aria-live="polite">{status}</p>
  </section>;
}
