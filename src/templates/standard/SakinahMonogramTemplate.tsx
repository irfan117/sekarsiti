import React from 'react';
import { ClientInvitationData } from '../../types/clientInvitation';
import sourceHtml from '../../../templstandar/sakinah_monogram_emerald_ivory_undangan_pernikahan_aisyah_rizky.html?raw';
import {
  createStandardSourceDataScript,
  createStandardSourceFeedbackScript,
  StandardSourceTemplateFrame,
} from './StandardSourceTemplateFrame';

interface Props {
  onBackToLanding?: () => void;
  onOrderViaWhatsApp?: () => void;
  customData?: ClientInvitationData;
}

const BASE_DATA_SCRIPT = createStandardSourceDataScript({
  replaceDateText: true,
  replacements: [
    { from: 'Aisyah Humaira Putri, S.Psi.', field: 'brideFullName' },
    { from: 'Aisyah Humaira Putri', field: 'brideFullName' },
    { from: 'Rizky Ramadhan Pratama, S.T.', field: 'groomFullName' },
    { from: 'Rizky Ramadhan Pratama', field: 'groomFullName' },
    { from: 'MINGGU, 18 OKTOBER 2026', field: 'eventDateFormatted', transform: 'uppercase' },
    { from: 'Minggu, 18 Oktober 2026', field: 'eventDateFormatted' },
    { from: 'Masjid Raya Al-Ikhlas', field: 'akadVenue' },
    { from: 'Pendopo Sakinah Heritage', field: 'resepsiVenue' },
    { from: '08.00 – 10.00 WIB', field: 'akadTime' },
    { from: '11.00 – 14.00 WIB', field: 'resepsiTime' },
    { from: 'YOGYAKARTA', field: 'city', transform: 'uppercase' },
    { from: 'Yogyakarta', field: 'city' },
    { from: 'BANK SYARIAH INDONESIA (BSI)', field: 'bankName', transform: 'uppercase' },
    { from: '7120 4859 10', field: 'accountNumber' },
    { from: 'BANK MANDIRI', field: 'secondaryBankName', transform: 'uppercase' },
    { from: '1370 0294 8172 5', field: 'secondaryAccountNumber' },
    { from: 'Aisyah', field: 'brideName' },
    { from: 'Rizky', field: 'groomName' },
  ],
  textTargets: [
    { selector: '#bride-card h3', field: 'brideFullName' },
    { selector: '#groom-card h3', field: 'groomFullName' },
    { selector: '#bride-card p', field: 'brideParents' },
    { selector: '#groom-card p', field: 'groomParents' },
    { selector: '#sacred-quote-text', field: 'quoteText' },
    { selector: '#sacred-quote-source', field: 'quoteSource' },
    { selector: '#primary-bank-card .bank-name-label', field: 'bankName' },
    { selector: '#primary-bank-card .bank-acc-number', field: 'accountNumber' },
    { selector: '#primary-bank-card .bank-acc-holder', field: 'accountHolder' },
    { selector: '#secondary-bank-card .bank-name-label', field: 'secondaryBankName' },
    { selector: '#secondary-bank-card .bank-acc-number', field: 'secondaryAccountNumber' },
    { selector: '#secondary-bank-card .bank-acc-holder', field: 'secondaryAccountHolder' },
  ],
  mapTargets: ['.maps-link-btn'],
  attributeTargets: [
    {
      selector: '.copy-rek-btn',
      field: 'accountNumber',
      attribute: 'data-rek',
      transform: 'digits',
      index: 0,
    },
    {
      selector: '.copy-rek-btn',
      field: 'secondaryAccountNumber',
      attribute: 'data-rek',
      transform: 'digits',
      hideParentWhenEmpty: true,
      index: 1,
    },
  ],
});

const CUSTOM_SAKINAH_BRIDGE = String.raw`
if (invitation) {
  const bInit = String(invitation.brideName || 'A').trim().charAt(0).toLocaleUpperCase('id-ID') || 'A';
  const gInit = String(invitation.groomName || 'R').trim().charAt(0).toLocaleUpperCase('id-ID') || 'R';

  document.querySelectorAll('#cover-monogram-bride, .dyn-bride-initial').forEach((el) => {
    el.textContent = bInit;
  });
  document.querySelectorAll('#cover-monogram-groom, .dyn-groom-initial').forEach((el) => {
    el.textContent = gInit;
  });

  const isPure = invitation.designMode === 'typography_pure';
  const bPhoto = !isPure && invitation.mediaSlots && invitation.mediaSlots.bridePortrait;
  const gPhoto = !isPure && invitation.mediaSlots && (invitation.mediaSlots.groomPortrait || invitation.mediaSlots.bridePortrait);

  const bImg = document.getElementById('bride-portrait-img');
  const bFallback = document.getElementById('bride-monogram-fallback');
  if (bImg && bFallback) {
    if (typeof bPhoto === 'string' && bPhoto && !bPhoto.startsWith('data:image/svg')) {
      bImg.src = bPhoto;
      bImg.classList.remove('hidden');
      bFallback.classList.add('hidden');
    } else {
      bImg.removeAttribute('src');
      bImg.classList.add('hidden');
      bFallback.classList.remove('hidden');
    }
  }

  const gImg = document.getElementById('groom-portrait-img');
  const gFallback = document.getElementById('groom-monogram-fallback');
  if (gImg && gFallback) {
    if (typeof gPhoto === 'string' && gPhoto && !gPhoto.startsWith('data:image/svg')) {
      gImg.src = gPhoto;
      gImg.classList.remove('hidden');
      gFallback.classList.add('hidden');
    } else {
      gImg.removeAttribute('src');
      gImg.classList.add('hidden');
      gFallback.classList.remove('hidden');
    }
  }

  const customAudio = document.getElementById('custom-bg-audio');
  if (customAudio && invitation.audioUrl) {
    customAudio.src = invitation.audioUrl;
  }
}
`;

const DATA_SCRIPT = `${BASE_DATA_SCRIPT}\n${CUSTOM_SAKINAH_BRIDGE}`;

const FEEDBACK_SCRIPT = createStandardSourceFeedbackScript({
  formSelector: '#sakinah-rsvp-form',
  nameSelector: '#rsvp-name-input',
  attendanceSelector: '#rsvp-attendance-select',
  countSelector: '#rsvp-count-select',
  messageSelector: '#rsvp-wish-textarea',
  alertSelector: '#rsvp-error-alert',
  listSelector: '#guestbook-list-box',
  countBadgeSelector: '#wishes-count-badge',
  statusCounts: [
    { attendance: 'Hadir', selector: '#stat-hadir' },
    { attendance: 'Ragu', selector: '#stat-ragu' },
    { attendance: 'Tidak Hadir', selector: '#stat-tidak' },
  ],
  entryCardClass:
    'wish-item-new bg-alabaster border-l-2 border-brass-500 p-3 shadow-xs text-left',
  entryNameClass: 'font-display text-base font-semibold text-cypress-900',
  entryMessageClass: 'mt-0.5 text-xs leading-relaxed text-cypress-600 whitespace-pre-line',
});

export const SakinahMonogramTemplate: React.FC<Props> = ({
  onBackToLanding,
  onOrderViaWhatsApp,
  customData,
}) => (
  <StandardSourceTemplateFrame
    sourceHtml={sourceHtml}
    title={`Undangan ${customData?.brideName || 'Aisyah'} & ${customData?.groomName || 'Rizky'} — Sakinah Monogram`}
    invitation={customData}
    onBackToLanding={onBackToLanding}
    onOrder={onOrderViaWhatsApp}
    orderPrice={69000}
    dataScript={DATA_SCRIPT}
    feedbackScript={FEEDBACK_SCRIPT}
  />
);
