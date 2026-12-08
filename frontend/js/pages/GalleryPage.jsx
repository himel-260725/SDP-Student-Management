import React, { useState } from 'react';
import {
  Heart,
  X,
  ArrowLeft,
  ArrowRight,
  Plus,
  Upload,
  Trash2,
  Image as ImageIcon,
  FolderPlus
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.js';
import { WingIcon } from '../components/WingIcon.jsx';
import { getWingLabel } from '../utils.js';
import styles from './GalleryPage.module.css';

const WING_ALBUMS = [
  {
    slug: 'sports',
    title: 'Sports & Athletics Album',
    clubId: 'events_and_clubs',
    clubName: 'Events & Clubs',
    subtitle: 'CPCL Cricket, Football & Athletics',
    description:
      'Champion trophies, CPCL cricket finals, inter-department football showdowns, and sports day highlights.',
    defaultCover: '/images/sports_field.jpg'
  },
  {
    slug: 'cultural',
    title: 'Cultural & Musical Gala Album',
    clubId: 'events_and_clubs',
    clubName: 'Events & Clubs',
    subtitle: 'Campus Cultural Nights & Drama',
    description:
      'Acoustic nights, Pohela Boishakh celebrations, stage dramas, and central auditorium performances.',
    defaultCover: '/images/cultural.jpg'
  },
  {
    slug: 'tour',
    title: 'Tour & Picnic Album',
    clubId: 'events_and_clubs',
    clubName: 'Events & Clubs',
    subtitle: 'Sajek Expeditions & Campus Tours',
    description:
      'Mountain treks in Sajek Valley, coastal retreats, and outdoor student expeditions.',
    defaultCover: '/images/tour.jpg'
  }
];

export function GalleryPage({ gallery, onPhotoLiked, onPhotoAdded, onPhotoDeleted }) {
  const { isEventManager } = useAuth();
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [albumClubFilter, setAlbumClubFilter] = useState('all');
  const [previewItem, setPreviewItem] = useState(null);

  // Controller upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [targetWing, setTargetWing] = useState('sports');
  const [title, setTitle] = useState('');
  const [eventName, setEventName] = useState('');
  const [caption, setCaption] = useState('');
  const [uploadTab, setUploadTab] = useState('files');
  const [urlsInput, setUrlsInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [uploadErr, setUploadErr] = useState('');

  const allItems = gallery || [];
  const filteredAlbums =
    albumClubFilter === 'computer_club'
      ? []
      : WING_ALBUMS.filter(
          (a) => albumClubFilter === 'all' || a.clubId === albumClubFilter
        );

  const currentAlbum = WING_ALBUMS.find((a) => a.slug === selectedAlbum) || null;
  const currentAlbumPhotos = currentAlbum
    ? allItems.filter((g) => g.wingSlug === currentAlbum.slug)
    : [];

  const handleLike = async (item) => {
    try {
      const res = await api.likePhoto(item.id);
      if (res.success && res.item) {
        onPhotoLiked(item.id, res.item.likes);
        if (previewItem?.id === item.id) {
          setPreviewItem({ ...previewItem, likes: res.item.likes });
        }
      }
    } catch {
      onPhotoLiked(item.id, (item.likes || 0) + 1);
    }
  };

  const handleDelete = async (e, item) => {
    e.stopPropagation();
    if (!isEventManager) return;
    try {
      const res = await api.deleteGalleryItem(item.id);
      if (res.success) {
        onPhotoDeleted?.(item.id);
        if (previewItem?.id === item.id) {
          setPreviewItem(null);
        }
      }
    } catch {
      // ignore
    }
  };

  const openUploadForAlbum = (wingSlug) => {
    setTargetWing(wingSlug || 'sports');
    setTitle('');
    setEventName('');
    setCaption('');
    setUrlsInput('');
    setSelectedFiles([]);
    setUploadMsg('');
    setUploadErr('');
    setUploadModalOpen(true);
  };

  const handleFileChange = (e) => {
    if (!e.target.files) return;
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          setSelectedFiles((prev) => [...prev, { name: file.name, dataUrl: ev.target.result }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadErr('');
    setUploadMsg('');

    const sources =
      uploadTab === 'files'
        ? selectedFiles.map((f) => f.dataUrl)
        : urlsInput
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);

    if (sources.length === 0) {
      setUploadErr('Please select at least one photo file or paste an image URL.');
      return;
    }

    const albumMeta = WING_ALBUMS.find((a) => a.slug === targetWing);
    setUploading(true);
    try {
      for (let i = 0; i < sources.length; i += 1) {
        const res = await api.createGalleryItem({
          title:
            title.trim() ||
            `${albumMeta?.title || 'Campus Highlight'}${sources.length > 1 ? ` #${i + 1}` : ''}`,
          imageUrl: sources[i],
          clubId: albumMeta?.clubId || 'events_and_clubs',
          wingSlug: targetWing,
          eventName: eventName.trim() || albumMeta?.subtitle || 'Campus Event',
          caption: caption.trim() || 'Uploaded by Event Controller'
        });
        if (res.success && res.item) {
          onPhotoAdded?.(res.item);
        }
      }
      setUploadMsg(`Successfully published ${sources.length} photo(s) to ${albumMeta?.title}.`);
      setSelectedFiles([]);
      setUrlsInput('');
      setTitle('');
    } catch (err) {
      setUploadErr(err.message || 'Unable to publish photo(s).');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>Campus Event Highlights</span>
          <h1 className={styles.title}>Event Photo Gallery</h1>
          <p className={styles.subtitle}>
            Explore dedicated club albums capturing City University sports championships, cultural
            evenings, and Sajek expeditions.
          </p>
        </div>

        {isEventManager && (
          <button
            type="button"
            onClick={() => openUploadForAlbum(selectedAlbum || 'sports')}
            className="cuec-btn cuec-btn-primary"
          >
            <FolderPlus style={{ width: '0.95rem', height: '0.95rem' }} />
            <span>Add Photos to Album</span>
          </button>
        )}
      </div>

      {!selectedAlbum && (
        <>
          <div className={styles.filterRow}>
            <div className={styles.filterButtons}>
              {[
                { key: 'all', label: 'All Albums' },
                { key: 'computer_club', label: 'Computer Clubs' },
                { key: 'events_and_clubs', label: 'Events & Clubs' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setAlbumClubFilter(tab.key)}
                  className={`${styles.filterBtn} ${
                    albumClubFilter === tab.key ? styles.filterBtnActive : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.75rem', color: '#737373' }}>
              Showing {filteredAlbums.length} of {WING_ALBUMS.length} dedicated albums
            </span>
          </div>

          {filteredAlbums.length > 0 && (
            <div className={styles.albumsGrid}>
            {filteredAlbums.map((album) => {
              const albumPhotos = allItems.filter((g) => g.wingSlug === album.slug);
              const coverUrl = albumPhotos[0]?.imageUrl || album.defaultCover;
              return (
                <div
                  key={album.slug}
                  onClick={() => setSelectedAlbum(album.slug)}
                  className={styles.albumCard}
                >
                  <div className={styles.albumCover}>
                    <img src={coverUrl} alt={album.title} className={styles.albumCoverImg} />
                    <div className={styles.albumScrim} />
                    <div
                      style={{
                        position: 'absolute',
                        top: '0.75rem',
                        left: '0.75rem',
                        right: '0.75rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span
                        style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          backgroundColor: 'rgba(0,0,0,0.6)',
                          color: '#fff',
                          fontSize: '10px',
                          fontWeight: 700
                        }}
                      >
                        {album.clubName}
                      </span>
                      <span
                        className="font-mono"
                        style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          backgroundColor: '#D40000',
                          color: '#fff',
                          fontSize: '10px',
                          fontWeight: 800
                        }}
                      >
                        {albumPhotos.length} Photo{albumPhotos.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div
                      style={{
                        position: 'absolute',
                        left: '1rem',
                        right: '1rem',
                        bottom: '0.85rem',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem'
                      }}
                    >
                      <div
                        style={{
                          width: '2.25rem',
                          height: '2.25rem',
                          borderRadius: '0.65rem',
                          backgroundColor: '#D40000',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <WingIcon slug={album.slug} size={18} forceWhite />
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1rem' }}>{album.title}</div>
                        <div style={{ fontSize: '11px', color: '#d4d4d4' }}>{album.subtitle}</div>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '1.1rem 1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.85rem',
                      flex: 1
                    }}
                  >
                    <p style={{ fontSize: '0.8rem', color: '#737373', lineHeight: 1.5 }}>
                      {album.description}
                    </p>
                    <div
                      style={{
                        borderTop: '1px solid #f0f0f0',
                        paddingTop: '0.75rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      {isEventManager ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openUploadForAlbum(album.slug);
                          }}
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            color: '#D40000',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Plus style={{ width: '0.85rem', height: '0.85rem' }} />
                          <span>Add Photos</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#737373' }}>
                          {album.clubName}
                        </span>
                      )}

                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          color: '#D40000',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}
                      >
                        <span>Open Album</span>
                        <ArrowRight style={{ width: '0.85rem', height: '0.85rem' }} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </>
      )}

      {selectedAlbum && currentAlbum && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <button
            type="button"
            onClick={() => setSelectedAlbum(null)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem',
              fontWeight: 700,
              color: '#D40000',
              cursor: 'pointer',
              width: 'fit-content'
            }}
          >
            <ArrowLeft style={{ width: '1rem', height: '1rem' }} />
            <span>Back to All Albums</span>
          </button>

          <div className={styles.albumHeaderBanner}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxWidth: '42rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '2.75rem',
                    height: '2.75rem',
                    borderRadius: '0.85rem',
                    backgroundColor: '#FDF0F3',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <WingIcon slug={currentAlbum.slug} size={22} />
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '0.25rem 0.7rem',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(255,255,255,0.12)'
                  }}
                >
                  {currentAlbum.clubName}
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '0.25rem 0.7rem',
                    borderRadius: '9999px',
                    backgroundColor: '#D40000'
                  }}
                >
                  {currentAlbumPhotos.length} Photo{currentAlbumPhotos.length === 1 ? '' : 's'}
                </span>
              </div>
              <h2 style={{ fontSize: 'clamp(1.4rem, 2.8vw, 2rem)', fontWeight: 800 }}>
                {currentAlbum.title}
              </h2>
              <p style={{ fontSize: '0.85rem', color: '#d4d4d4', lineHeight: 1.55 }}>
                {currentAlbum.description}
              </p>
            </div>

            {isEventManager && (
              <button
                type="button"
                onClick={() => openUploadForAlbum(currentAlbum.slug)}
                className="cuec-btn cuec-btn-primary"
              >
                <Plus style={{ width: '0.95rem', height: '0.95rem' }} />
                <span>Add Photos to this Album</span>
              </button>
            )}
          </div>

          {currentAlbumPhotos.length === 0 ? (
            <div
              style={{
                padding: '3rem 1.5rem',
                borderRadius: '1.25rem',
                border: '1px dashed #d4d4d4',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <ImageIcon style={{ width: '2rem', height: '2rem', color: '#D40000' }} />
              <div style={{ fontWeight: 800 }}>No photos in this album yet</div>
              {isEventManager && (
                <button
                  type="button"
                  onClick={() => openUploadForAlbum(currentAlbum.slug)}
                  className="cuec-btn cuec-btn-primary"
                >
                  <Plus style={{ width: '0.9rem', height: '0.9rem' }} />
                  <span>Add First Photo</span>
                </button>
              )}
            </div>
          ) : (
            <div className={styles.grid}>
              {currentAlbumPhotos.map((item) => (
                <div key={item.id} className={styles.card}>
                  <div className={styles.imgBox} onClick={() => setPreviewItem(item)}>
                    <img src={item.imageUrl} alt={item.title} className={styles.img} />
                  </div>
                  <div className={styles.body}>
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#D40000' }}>
                        {getWingLabel(item.wingSlug)} · {item.date}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', marginTop: '0.15rem' }}>
                        {item.title}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => handleLike(item)}
                        className={styles.likeBtn}
                      >
                        <Heart style={{ width: '0.85rem', height: '0.85rem' }} />
                        <span className="font-mono">{item.likes || 0}</span>
                      </button>
                      {isEventManager && (
                        <button
                          type="button"
                          onClick={(e) => handleDelete(e, item)}
                          className={styles.deleteBtn}
                          title="Delete Photo"
                          aria-label="Delete Photo"
                        >
                          <Trash2 style={{ width: '0.85rem', height: '0.85rem' }} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {previewItem && (
        <div className={styles.lightboxBackdrop} onClick={() => setPreviewItem(null)}>
          <div className={styles.lightboxCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ position: 'relative' }}>
              <img
                src={previewItem.imageUrl}
                alt={previewItem.title}
                style={{ width: '100%', maxHeight: '70vh', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                style={{
                  position: 'absolute',
                  top: '0.75rem',
                  right: '0.75rem',
                  width: '2rem',
                  height: '2rem',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(0,0,0,0.65)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X style={{ width: '1rem', height: '1rem' }} />
              </button>
            </div>
            <div style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{previewItem.title}</div>
                <p style={{ fontSize: '0.8125rem', color: '#d4d4d4', marginTop: '0.35rem' }}>
                  {previewItem.caption}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => handleLike(previewItem)}
                  className={styles.likeBtn}
                >
                  <Heart style={{ width: '0.85rem', height: '0.85rem' }} />
                  <span className="font-mono">{previewItem.likes || 0}</span>
                </button>
                {isEventManager && (
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, previewItem)}
                    className={styles.deleteBtn}
                  >
                    <Trash2 style={{ width: '0.85rem', height: '0.85rem' }} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadModalOpen && isEventManager && (
        <div className="cuec-modal-backdrop" onClick={() => setUploadModalOpen(false)}>
          <div className={styles.uploadModalCard} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <div className={styles.kicker}>Controller Photo Publishing</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Add Photos to Album</h3>
              </div>
              <button type="button" onClick={() => setUploadModalOpen(false)} aria-label="Close">
                <X style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>

            {uploadMsg && (
              <div style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', backgroundColor: '#ecfdf5', color: '#065f46', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                {uploadMsg}
              </div>
            )}
            {uploadErr && (
              <div style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', backgroundColor: '#fef2f2', color: '#991b1b', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                {uploadErr}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Target Album
                </label>
                <select
                  value={targetWing}
                  onChange={(e) => setTargetWing(e.target.value)}
                  className="cuec-select"
                >
                  {WING_ALBUMS.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.title} ({a.clubName})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setUploadTab('files')}
                  className={`${styles.filterBtn} ${uploadTab === 'files' ? styles.filterBtnActive : ''}`}
                >
                  <Upload style={{ width: '0.85rem', height: '0.85rem', display: 'inline', marginRight: '0.3rem' }} />
                  Upload Device Files
                </button>
                <button
                  type="button"
                  onClick={() => setUploadTab('urls')}
                  className={`${styles.filterBtn} ${uploadTab === 'urls' ? styles.filterBtnActive : ''}`}
                >
                  <ImageIcon style={{ width: '0.85rem', height: '0.85rem', display: 'inline', marginRight: '0.3rem' }} />
                  Paste Image URLs
                </button>
              </div>

              {uploadTab === 'files' ? (
                <div>
                  <label
                    style={{
                      display: 'block',
                      border: '2px dashed #d4d4d4',
                      borderRadius: '0.875rem',
                      padding: '1.25rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                    Click to select one or multiple image files ({selectedFiles.length} selected)
                  </label>
                </div>
              ) : (
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Image URL(s) (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={urlsInput}
                    onChange={(e) => setUrlsInput(e.target.value)}
                    placeholder="/images/programming.jpg"
                    className="cuec-textarea"
                  />
                </div>
              )}

              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                  Photo Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Intra-University Hackathon Awards"
                  className="cuec-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Event Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className="cuec-input"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 700, display: 'block', marginBottom: '0.25rem' }}>
                    Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="cuec-input"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className={styles.filterBtn}
                >
                  Close
                </button>
                <button type="submit" disabled={uploading} className="cuec-btn cuec-btn-primary">
                  <Upload style={{ width: '0.9rem', height: '0.9rem' }} />
                  <span>{uploading ? 'Publishing...' : 'Publish Photo(s)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
