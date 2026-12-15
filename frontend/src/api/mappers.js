/** Shared API ↔ UI field mapping for backend integration */
import { mapCaseStudyToAdminForm, mapCaseStudyAdminPayload, mapCaseStudyToPublic } from '../utils/caseStudyMappers';
import { mapTeamToAdminForm, mapTeamAdminPayload } from '../utils/teamMappers';

export const withMetaAsPagination = (body) => {
  if (!body || typeof body !== 'object') return body;
  if (body.pagination || !body.meta) return body;
  const { page, limit, total, totalPages, hasNextPage, hasPrevPage } = body.meta;
  return {
    ...body,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: hasNextPage,
      hasPrev: hasPrevPage,
    },
  };
};

const snake = (s) => String(s).replace(/([A-Z])/g, '_$1').toLowerCase();

export const pick = (obj, ...keys) => {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null && obj?.[key] !== '') return obj[key];
  }
  return '';
};

export const normalizeSubmissionRow = (row) => {
  if (!row) return row;
  const first = row.firstName || row.first_name || '';
  const last = row.lastName || row.last_name || '';
  const fullName = row.fullName || row.full_name || row.name || `${first} ${last}`.trim();
  return {
    ...row,
    name: fullName || row.email,
    email: row.email,
    phone: row.phone || '',
    subject: row.subject || '',
    message: row.message || '',
    business_name:
      row.businessName ||
      row.business_name ||
      row.companyName ||
      row.company_name ||
      '',
    company_name: row.companyName || row.company_name || row.businessName || row.business_name || '',
    project_title: row.projectTitle || row.project_title || '',
    project_description: row.projectDescription || row.project_description || '',
    timeline: row.timeline || '',
    budget: row.budget ?? null,
    currency: row.currency || '',
    srs_document: row.srsDocument || row.srs_document || '',
    attachment_url: row.attachmentUrl || row.attachment_url || '',
    enquiry_number: row.enquiryNumber || row.enquiry_number || null,
    quotation_number: row.quotationNumber || row.quotation_number || null,
    job_title: row.jobTitle || row.job_title || row.vacancy?.jobTitle || row.vacancy?.job_title || row.vacancy?.title,
    vacancy_id: row.vacancyId || row.vacancy_id || row.vacancy?.id || null,
    application_number: row.applicationNumber || row.application_number || null,
    cover_letter: row.coverLetter || row.cover_letter || '',
    resume_url: row.resumeUrl || row.resume_url || '',
    linkedin_url: row.linkedinUrl || row.linkedin_url || '',
    portfolio_url: row.portfolioUrl || row.portfolio_url || '',
    admin_remarks: row.adminRemarks || row.admin_remarks || '',
    rejection_reason: row.rejectionReason || row.rejection_reason || '',
    status: row.status,
    created_at: row.createdAt || row.created_at,
    calendar_sync_status: row.calendarSyncStatus || row.calendar_sync_status || null,
    calendar_sync_error: row.calendarSyncError || row.calendar_sync_error || null,
    google_calendar_event_id: row.googleCalendarEventId || row.google_calendar_event_id || null,
    google_calendar_event_link: row.googleCalendarEventLink || row.google_calendar_event_link || null,
    booking_number: row.bookingNumber || row.booking_number || null,
    request_number: row.requestNumber || row.request_number || null,
    request_type: row.requestType || row.request_type || null,
    company_details: row.companyDetails || row.company_details || '',
  };
};

export const normalizeConsultationRow = (row) => {
  if (!row) return row;
  const base = normalizeSubmissionRow(row);
  return {
    ...base,
    fullName: row.fullName || row.full_name || base.name,
    companyName: row.companyName || row.company_name || base.business_name || '',
    phone: row.phone || '',
    preferredDate: row.preferredDate || row.preferred_date || '',
    preferredTime: row.preferredTime || row.preferred_time || '',
    preferredLanguage: row.preferredLanguage || row.preferred_language || '',
    customerTimezone: row.customerTimezone || row.customer_timezone || '',
    meetingPlatform: row.meetingPlatform || row.meeting_platform || '',
    meetingDuration: row.meetingDuration ?? row.meeting_duration ?? null,
    meetingLink: row.meetingLink || row.meeting_link || '',
    projectDescription: row.projectDescription || row.project_description || '',
    additionalNotes: row.additionalNotes || row.additional_notes || '',
    adminRemarks: row.adminRemarks || row.admin_remarks || '',
    budget: row.budget ?? null,
    currency: row.currency || '',
    country_name: row.country?.countryName || row.country_name || '',
    country: row.country || null,
    manager_name: row.manager?.managerName || row.manager_name || '',
    manager_email: row.manager?.email || row.manager_email || '',
    manager: row.manager || null,
    whatsappUrl: row.whatsappUrl || null,
    emailSent: row.emailSent ?? row.email_sent ?? false,
    managerEmailSent: row.managerEmailSent ?? row.manager_email_sent ?? false,
  };
};

export const normalizeAdminRow = (endpoint, row) => {
  if (!row) return row;
  const base = { ...row };

  if (endpoint === 'consultations') {
    return normalizeConsultationRow(base);
  }

  if (['job-applications', 'job_applications', 'quotation-requests', 'quotation_requests', 'quotations', 'project-enquiries', 'project_enquiries', 'enquiries', 'newsletter', 'contact-messages', 'contact_messages', 'product-requests', 'product_requests'].includes(endpoint)) {
    return normalizeSubmissionRow(base);
  }

  if (endpoint === 'team') {
    return {
      ...base,
      name: pick(base, 'fullName', 'name'),
      position: pick(base, 'designation', 'position'),
      photo: pick(base, 'profileImage', 'photo', 'image'),
      description: pick(base, 'bio', 'description'),
      department: base.team?.name || base.department || base.teamId || '',
      display_order: base.displayOrder ?? base.display_order,
      is_featured: base.isFeatured ?? base.is_featured,
    };
  }

  if (endpoint === 'teams') {
    return mapTeamToAdminForm(base);
  }

  if (endpoint === 'jobs') {
    const toText = (v) =>
      Array.isArray(v) ? v.join('\n') : (v || '');
    const min = base.minimumSalary ?? base.minimum_salary;
    const max = base.maximumSalary ?? base.maximum_salary;
    const cur = base.currency || '';
    let salary = base.salaryRange || base.salary || '';
    if (!salary && (min != null || max != null)) {
      salary =
        min != null && max != null && min !== max
          ? `${min} - ${max}`
          : String(min ?? max ?? '');
    }
    return {
      ...base,
      title: pick(base, 'jobTitle', 'title'),
      employment_type: base.employmentType || base.employment_type,
      work_mode: base.workMode || base.work_mode || 'remote',
      short_description: base.shortDescription || base.short_description,
      experience: base.experienceRequired || base.experienceLevel || base.experience,
      salary,
      description: base.jobDescription || base.description,
      requirements: toText(base.requirements || base.requiredSkills),
      responsibilities: toText(base.responsibilities || base.keyResponsibilities),
      skills: toText(base.skills),
      application_deadline: base.applicationDeadline
        ? String(base.applicationDeadline).slice(0, 10)
        : base.application_deadline || '',
      applicationDeadline: base.applicationDeadline
        ? String(base.applicationDeadline).slice(0, 10)
        : base.application_deadline || '',
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'events') {
    const start = base.startDate || base.start_date || base.event_date;
    const tags = Array.isArray(base.tags)
      ? base.tags.map((t) => t?.name || t).filter(Boolean).join(', ')
      : (base.tags || '');
    return {
      ...base,
      event_date: start ? String(start).slice(0, 10) : base.event_date,
      event_time: base.event_time || (start ? String(start).slice(11, 16) : ''),
      banner: pick(base, 'coverImage', 'bannerImage', 'banner'),
      venue: pick(base, 'venueName', 'venue', 'location'),
      short_description: base.shortDescription || base.short_description,
      event_type: base.eventType || base.event_type,
      meeting_link: base.meetingLink || base.meeting_link,
      startDate: base.startDate || start,
      endDate: base.endDate || base.end_date,
      registrationDeadline: base.registrationDeadline || base.registration_deadline,
      is_featured: base.isFeatured ?? base.is_featured,
      tags,
    };
  }

  if (endpoint === 'blogs') {
    const tags = Array.isArray(base.tags)
      ? base.tags.map((t) => t?.name || t).filter(Boolean).join(', ')
      : (base.tags || '');
    return {
      ...base,
      thumbnail: pick(base, 'coverImage', 'thumbnail'),
      coverImage: pick(base, 'coverImage', 'thumbnail'),
      banner_image: pick(base, 'bannerImage', 'banner_image'),
      bannerImage: pick(base, 'bannerImage', 'banner_image'),
      description: base.excerpt || base.description,
      excerpt: base.excerpt || base.description,
      read_time: base.readingTime ?? base.read_time,
      published_at: base.publishedAt || base.published_at,
      category_id: base.categoryId ?? base.category_id ?? base.category?.id,
      category_name: base.category?.name || base.categoryName || base.category_name,
      is_featured: base.isFeatured ?? base.is_featured,
      display_order: base.displayOrder ?? base.display_order,
      tags,
    };
  }

  if (endpoint === 'faqs') {
    return {
      ...base,
      is_featured: base.isFeatured ?? base.is_featured,
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'awards') {
    return {
      ...base,
      type: base.type === 'participant' ? 'participant' : 'award',
      image: base.image || '',
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'partners') {
    return {
      ...base,
      title: base.title || '',
      logo: base.logo || '',
      cover_image: base.coverImage || base.cover_image || '',
      short_description: base.shortDescription || base.short_description || '',
      description: base.description || '',
      display_order: base.displayOrder ?? base.display_order ?? 0,
    };
  }

  if (endpoint === 'asr') {
    const imgs = Array.isArray(base.images)
      ? base.images
      : typeof base.images === 'string' && base.images.trim()
        ? base.images.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    return {
      ...base,
      title: base.title || '',
      slug: base.slug || '',
      short_description: base.shortDescription || base.short_description || '',
      description: base.description || '',
      icon: base.icon || '',
      banner_image: base.bannerImage || base.banner_image || '',
      images: imgs,
      images_csv: imgs.join(', '),
      video_url: base.videoUrl || base.video_url || '',
      display_order: base.displayOrder ?? base.display_order ?? 0,
    };
  }

  if (endpoint === 'startups') {
    return {
      ...base,
      tagline: base.tagline || '',
      image: base.image || '',
      category: base.category || '',
      stage: base.stage || 'idea',
      technology: base.technology || '',
      project_url: base.projectUrl || base.project_url || '',
      demo_url: base.demoUrl || base.demo_url || '',
      is_featured: !!(base.isFeatured ?? base.is_featured),
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'legal-pages') {
    return {
      ...base,
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'managers') {
    const isActive = base.isActive ?? base.is_active ?? true;
    return {
      ...base,
      full_name: base.fullName || base.full_name,
      name: base.fullName || base.full_name,
      is_active: isActive,
      status: isActive ? 'active' : 'inactive',
      last_login: base.lastLogin || base.last_login,
    };
  }

  if (endpoint === 'directors') {
    const asList = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };
    return {
      ...base,
      image: base.image || base.photo || '',
      banner_image: base.bannerImage || base.banner_image || '',
      tagline: base.tagline || '',
      biography: base.biography || '',
      quote: base.quote || '',
      email: base.email || '',
      phone: base.phone || '',
      location: base.location || '',
      website: base.website || '',
      linkedin: base.linkedin || '',
      twitter: base.twitter || '',
      facebook: base.facebook || '',
      instagram: base.instagram || '',
      youtube: base.youtube || '',
      experience_years: base.experienceYears ?? base.experience_years ?? '',
      education: asList(base.education),
      experience: asList(base.experience),
      achievements: asList(base.achievements),
      specialties: asList(base.specialties),
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'testimonials') {
    return {
      ...base,
      name: pick(base, 'clientName', 'name'),
      company: pick(base, 'companyName', 'company'),
      position: pick(base, 'designation', 'position'),
      experience: base.experience || '',
      photo: pick(base, 'clientPhoto', 'photo'),
      review: pick(base, 'testimonial', 'testimonialText', 'review', 'message'),
      company_logo: pick(base, 'companyLogo', 'company_logo'),
      project_name: pick(base, 'projectName', 'project_name'),
      testimonial_type: base.testimonialType || base.testimonial_type || 'client',
      is_featured: base.isFeatured ?? base.is_featured,
      is_verified: base.isVerified ?? base.is_verified,
      display_order: base.displayOrder ?? base.display_order,
    };
  }

  if (endpoint === 'services') {
    const toListString = (v) =>
      Array.isArray(v) ? v.join(', ') : (v || '');
    return {
      ...base,
      short_description: base.shortDescription || base.short_description,
      image: pick(base, 'featuredImage', 'image'),
      banner_image: pick(base, 'bannerImage', 'banner_image'),
      heading: base.heading || '',
      features: toListString(base.features),
      technologies: toListString(base.technologies),
      key_benefits: toListString(base.keyBenefits || base.key_benefits),
      ideal_for: toListString(base.idealFor || base.ideal_for),
      industries: Array.isArray(base.industries)
        ? base.industries
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                    icon: item?.icon || '',
                  }
            )
            .filter((item) => item.title)
        : [],
      development_process: Array.isArray(base.developmentProcess || base.development_process)
        ? (base.developmentProcess || base.development_process)
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                  }
            )
            .filter((item) => item.title)
        : [],
      why_choose_us: Array.isArray(base.whyChooseUs || base.why_choose_us)
        ? (base.whyChooseUs || base.why_choose_us)
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                  }
            )
            .filter((item) => item.title)
        : [],
      starting_price: base.startingPrice ?? base.starting_price ?? '',
      is_featured: base.isFeatured ?? base.is_featured,
      display_order: base.displayOrder ?? base.display_order,
      category_id: base.categoryId ?? base.category_id ?? base.category?.id ?? '',
      category_name: base.category?.name || base.categoryName || base.category_name || '',
    };
  }

  if (endpoint === 'products') {
    const toListString = (v) =>
      Array.isArray(v) ? v.join(', ') : (v || '');
    return {
      ...base,
      name: base.title || base.name || '',
      title: base.title || base.name || '',
      short_description: base.shortDescription || base.short_description || '',
      logo: pick(base, 'logo', 'featuredImage'),
      screenshot: pick(base, 'thumbnail', 'screenshot', 'bannerImage'),
      thumbnail: pick(base, 'thumbnail', 'screenshot'),
      gallery_images: toListString(base.galleryImages || base.gallery_images),
      clients: toListString(base.clients),
      related_services: toListString(base.relatedServices || base.related_services),
      demo_link: base.liveDemoUrl || base.live_demo_url || base.demoLink || base.demo_link || '',
      video_url: base.videoUrl || base.video_url || base.youtubeUrl || base.youtube_url || '',
      videoUrl: base.videoUrl || base.video_url || base.youtubeUrl || base.youtube_url || '',
      is_featured: base.isFeatured ?? base.is_featured,
      display_order: base.displayOrder ?? base.display_order,
      status: base.status || 'draft',
    };
  }

  if (endpoint === 'case-studies') {
    return {
      ...base,
      ...mapCaseStudyToAdminForm(base),
    };
  }

  if (endpoint === 'countries') {
    const active = base.isActive ?? base.is_active;
    const isActiveBool = !(active === false || active === 0 || active === '0' || active === 'false');
    return {
      ...base,
      countryName: pick(base, 'countryName', 'country_name'),
      country_name: pick(base, 'countryName', 'country_name'),
      countryCode: pick(base, 'countryCode', 'country_code'),
      country_code: pick(base, 'countryCode', 'country_code'),
      isoCode: pick(base, 'isoCode', 'iso_code'),
      iso_code: pick(base, 'isoCode', 'iso_code'),
      is_active: isActiveBool,
      isActive: isActiveBool ? 'true' : 'false',
      status: isActiveBool ? 'active' : 'inactive',
    };
  }

  if (endpoint === 'consultants' || endpoint === 'country-managers') {
    const active = base.isActive ?? base.is_active;
    const isActiveBool = !(active === false || active === 0 || active === '0' || active === 'false');
    const countryName =
      base.country?.countryName ||
      base.countryName ||
      base.country_name ||
      '';
    const schedule = base.availableSchedule !== undefined ? base.availableSchedule : base.available_schedule;
    return {
      ...base,
      managerName: pick(base, 'managerName', 'manager_name'),
      manager_name: pick(base, 'managerName', 'manager_name'),
      countryName,
      country_name: countryName,
      countryId: base.countryId || base.country_id || base.country?.id,
      country_id: base.countryId || base.country_id || base.country?.id,
      whatsappNumber: pick(base, 'whatsappNumber', 'whatsapp_number'),
      whatsapp_number: pick(base, 'whatsappNumber', 'whatsapp_number'),
      googleCalendarEmail: pick(base, 'googleCalendarEmail', 'google_calendar_email'),
      google_calendar_email: pick(base, 'googleCalendarEmail', 'google_calendar_email'),
      profileImage: pick(base, 'profileImage', 'profile_image'),
      profile_image: pick(base, 'profileImage', 'profile_image'),
      availableSchedule: schedule,
      available_schedule: schedule,
      is_active: isActiveBool,
      isActive: isActiveBool ? 'true' : 'false',
      status: isActiveBool ? 'active' : 'inactive',
    };
  }

  // Generic snake_case aliases for legacy UI fields
  Object.keys(base).forEach((key) => {
    if (!key.includes('_') && /[A-Z]/.test(key)) {
      base[snake(key)] = base[key];
    }
  });

  return base;
};

const EMPLOYMENT_MAP = {
  'full-time': 'full_time',
  'part-time': 'part_time',
  contract: 'contract',
  internship: 'internship',
  freelance: 'freelance',
};

const JOB_STATUS_MAP = {
  active: 'published',
  inactive: 'draft',
  closed: 'closed',
};

export const mapAdminPayload = (endpoint, data) => {
  const raw = { ...(data || {}) };

  if (endpoint === 'team') {
    return {
      fullName: raw.fullName || raw.name,
      designation: raw.designation || raw.position,
      teamId: Number(raw.teamId || raw.team_id || raw.department) || undefined,
      bio: raw.bio || raw.description || null,
      profileImage: raw.profileImage || raw.photo || null,
      email: raw.email || null,
      linkedin: raw.linkedin || null,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'teams') {
    return mapTeamAdminPayload(raw);
  }

  if (endpoint === 'jobs') {
    const toLines = (v) => {
      if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
      if (typeof v === 'string' && v.trim()) {
        return v
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [];
    };

    const parseSalary = (salary) => {
      if (!salary && salary !== 0) {
        return {
          salaryType: 'negotiable',
          minimumSalary: null,
          maximumSalary: null,
          currency: null,
        };
      }
      const salaryStr = String(salary).trim();
      // Extract currency prefix (e.g. "LKR" from "LKR 55,000" or "$" from "$500")
      const currencyMatch = salaryStr.match(/^([A-Za-z$€£¥₹]{1,5})\s/);
      const extractedCurrency = currencyMatch ? currencyMatch[1] : null;
      const nums = salaryStr
        .match(/[\d,.]+/g)
        ?.map((n) => Number(String(n).replace(/,/g, '')))
        .filter((n) => !Number.isNaN(n));
      if (!nums?.length) {
        return {
          salaryType: 'negotiable',
          minimumSalary: null,
          maximumSalary: null,
          currency: extractedCurrency,
        };
      }
      if (nums.length === 1) {
        return {
          salaryType: 'fixed',
          minimumSalary: nums[0],
          maximumSalary: nums[0],
          currency: extractedCurrency,
        };
      }
      return {
        salaryType: 'range',
        minimumSalary: Math.min(nums[0], nums[1]),
        maximumSalary: Math.max(nums[0], nums[1]),
        currency: extractedCurrency,
      };
    };

    const employment = raw.employmentType || raw.employment_type || 'full_time';
    const salaryInfo = parseSalary(raw.salaryRange || raw.salary);
    const deadline =
      raw.applicationDeadline ||
      raw.application_deadline ||
      (() => {
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return d.toISOString().slice(0, 10);
      })();

    return {
      jobTitle: raw.jobTitle || raw.title,
      department: raw.department || 'General',
      employmentType: EMPLOYMENT_MAP[employment] || employment,
      location: raw.location || 'Remote',
      experienceRequired: raw.experienceRequired || raw.experience || '1+ years',
      workMode: raw.workMode || raw.work_mode || 'remote',
      shortDescription:
        raw.shortDescription ||
        raw.short_description ||
        String(raw.jobDescription || raw.description || '').slice(0, 500) ||
        null,
      jobDescription: raw.jobDescription || raw.description || 'Job description',
      requirements: toLines(raw.requirements || raw.requiredSkills),
      responsibilities: toLines(raw.responsibilities || raw.keyResponsibilities),
      skills: toLines(raw.skills),
      applicationDeadline: String(deadline).slice(0, 10),
      salaryType: raw.salaryType || raw.salary_type || salaryInfo.salaryType,
      minimumSalary:
        raw.minimumSalary ?? raw.minimum_salary ?? salaryInfo.minimumSalary,
      maximumSalary:
        raw.maximumSalary ?? raw.maximum_salary ?? salaryInfo.maximumSalary,
      currency: raw.currency || salaryInfo.currency || '',
      status: JOB_STATUS_MAP[raw.status] || raw.status || 'draft',
    };
  }

  if (endpoint === 'events') {
    const toIso = (value, fallback) => {
      if (!value) return fallback;
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
      return fallback;
    };
    const date = raw.startDate || raw.event_date || new Date().toISOString().slice(0, 10);
    const time = raw.event_time || '10:00';
    const startFallback = /^\d{4}-\d{2}-\d{2}T/.test(String(date))
      ? toIso(date, new Date().toISOString())
      : new Date(`${String(date).slice(0, 10)}T${time}:00`).toISOString();
    const startDate = toIso(raw.startDate, startFallback);
    const endDate = toIso(
      raw.endDate,
      new Date(new Date(startDate).getTime() + 2 * 3600000).toISOString()
    );
    const registrationDeadline = toIso(raw.registrationDeadline, endDate);
    const venueName = (raw.venueName || raw.venue || '').trim() || null;
    const mode = raw.mode || (venueName ? 'offline' : 'online');
    let description = String(raw.description || raw.shortDescription || raw.short_description || '').trim();
    if (description.length < 10) {
      description = `${description} ${raw.title || 'Event'}`.trim().padEnd(10, '.');
    }
    const capacity = Number(raw.capacity) || 100;
    return {
      title: raw.title,
      description,
      shortDescription:
        raw.shortDescription ||
        raw.short_description ||
        description.slice(0, 200) ||
        '',
      coverImage: raw.coverImage || raw.banner || null,
      venueName,
      city: raw.city || null,
      country: raw.country || null,
      meetingLink: raw.meetingLink || raw.meeting_link || null,
      eventType: raw.eventType || raw.event_type || 'other',
      mode,
      startDate,
      endDate,
      registrationDeadline,
      capacity,
      availableSeats: Number(raw.availableSeats ?? raw.available_seats) || capacity,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      status: ['upcoming', 'past'].includes(raw.status) ? 'published' : (raw.status || 'draft'),
    };
  }

  if (endpoint === 'blogs') {
    let content = String(raw.content || raw.description || '').trim();
    if (content.length < 20) {
      content = `${content} ${raw.title || 'Article'}`.trim().padEnd(20, '.');
    }
    const tags = Array.isArray(raw.tags)
      ? raw.tags
      : String(raw.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
    const categoryId = Number(raw.categoryId ?? raw.category_id);
    return {
      title: raw.title,
      content,
      excerpt: raw.excerpt || raw.description || null,
      coverImage: raw.coverImage || raw.thumbnail || null,
      bannerImage: raw.bannerImage || raw.banner_image || null,
      categoryId: Number.isFinite(categoryId) && categoryId > 0 ? categoryId : undefined,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      status: raw.status || 'draft',
      tags,
    };
  }

  if (endpoint === 'awards') {
    return {
      title: String(raw.title || '').trim(),
      type: raw.type === 'participant' ? 'participant' : 'award',
      organization: raw.organization || null,
      year: raw.year || null,
      image: raw.image || null,
      description: raw.description || null,
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'partners') {
    return {
      title: String(raw.title || '').trim(),
      logo: raw.logo || null,
      coverImage: raw.coverImage || raw.cover_image || null,
      shortDescription: raw.shortDescription || raw.short_description || null,
      description: raw.description || null,
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'asr') {
    const rawImages = raw.images_csv !== undefined ? raw.images_csv : raw.images;
    const images = Array.isArray(rawImages)
      ? rawImages.map((s) => String(s || '').trim()).filter(Boolean)
      : String(rawImages || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    return {
      title: String(raw.title || '').trim(),
      shortDescription: raw.shortDescription || raw.short_description || null,
      description: raw.description || null,
      icon: raw.icon || null,
      bannerImage: raw.bannerImage || raw.banner_image || null,
      images,
      videoUrl: raw.videoUrl || raw.video_url || null,
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'startups') {
    return {
      title: String(raw.title || '').trim(),
      slug: String(raw.slug || '').trim() || undefined,
      tagline: raw.tagline || null,
      description: raw.description || null,
      image: raw.image || null,
      category: raw.category || null,
      stage: raw.stage || 'idea',
      technology: raw.technology || null,
      projectUrl: raw.project_url || raw.projectUrl || null,
      demoUrl: raw.demo_url || raw.demoUrl || null,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'legal-pages') {
    return {
      title: String(raw.title || '').trim(),
      slug: String(raw.slug || '').trim() || undefined,
      content: String(raw.content || '').trim(),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'draft',
    };
  }

  if (endpoint === 'managers') {
    const payload = {
      fullName: String(raw.fullName || raw.full_name || raw.name || '').trim(),
      email: String(raw.email || '').trim().toLowerCase(),
      isActive: raw.isActive ?? raw.is_active ?? raw.status !== 'inactive',
    };
    if (raw.password) payload.password = String(raw.password).trim();
    return payload;
  }

  if (endpoint === 'directors') {
    const asList = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') {
        return value
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [];
    };
    const years = raw.experienceYears ?? raw.experience_years;
    return {
      name: String(raw.name || '').trim(),
      designation: String(raw.designation || '').trim(),
      tagline: raw.tagline || null,
      image: raw.image || null,
      bannerImage: raw.bannerImage || raw.banner_image || null,
      description: raw.description || null,
      biography: raw.biography || null,
      quote: raw.quote || null,
      email: raw.email || null,
      phone: raw.phone || null,
      location: raw.location || null,
      website: raw.website || null,
      linkedin: raw.linkedin || null,
      twitter: raw.twitter || null,
      facebook: raw.facebook || null,
      instagram: raw.instagram || null,
      youtube: raw.youtube || null,
      experienceYears: years === '' || years == null ? null : Number(years),
      education: asList(raw.education),
      experience: asList(raw.experience),
      achievements: asList(raw.achievements),
      specialties: asList(raw.specialties),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };
  }

  if (endpoint === 'faqs') {
    let answer = String(raw.answer || '').trim();
    if (answer.length < 10) {
      answer = `${answer} Contact us for more details.`.trim();
    }
    return {
      question: raw.question,
      answer,
      section: raw.section || 'home',
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'draft',
    };
  }

  if (endpoint === 'testimonials') {
    const testimonialType =
      raw.testimonialType ||
      raw.testimonial_type ||
      raw.type ||
      'client';
    const isEmployee = testimonialType === 'employee';
    let text = String(
      raw.testimonial || raw.testimonialText || raw.review || raw.message || ''
    ).trim();
    if (text.length < 10) {
      text = `${text} Great experience working with AppZ Makers.`.trim();
    }
    const rating = Math.min(5, Math.max(1, Number(raw.rating) || 5));
    return {
      clientName: raw.clientName || raw.name,
      companyName: raw.companyName || raw.company || (isEmployee ? 'AppZ Makers' : undefined),
      designation: raw.designation || raw.position || null,
      experience: raw.experience || null,
      clientPhoto: raw.clientPhoto || raw.photo || null,
      companyLogo: raw.companyLogo || raw.company_logo || null,
      country: raw.country || null,
      projectName: raw.projectName || raw.project_name || null,
      rating,
      testimonial: text,
      testimonialType,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      isVerified: !!(raw.isVerified ?? raw.is_verified),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'pending',
      serviceId: raw.serviceId || raw.service_id || null,
      caseStudyId: raw.caseStudyId || raw.case_study_id || null,
    };
  }

  if (endpoint === 'services') {
    const toList = (v) => {
      if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
      if (typeof v === 'string' && v.trim()) {
        return v.split(',').map((s) => s.trim()).filter(Boolean);
      }
      return [];
    };

    const title = String(raw.title || '').trim();
    const descriptionRaw = String(raw.description || raw.short_description || '').trim();
    const description =
      descriptionRaw.length >= 10
        ? descriptionRaw
        : descriptionRaw
          ? `${descriptionRaw}. Professional IT services delivered by AppZ Makers.`
          : 'Professional IT services delivered by AppZ Makers for modern businesses.';

    const payload = {
      title,
      description,
      shortDescription: raw.shortDescription || raw.short_description || null,
      heading: raw.heading || null,
      icon: raw.icon || null,
      featuredImage: raw.featuredImage || raw.image || null,
      bannerImage: raw.bannerImage || raw.banner_image || null,
      features: toList(raw.features),
      technologies: toList(raw.technologies),
      keyBenefits: toList(raw.keyBenefits || raw.key_benefits),
      idealFor: toList(raw.idealFor || raw.ideal_for),
      industries: Array.isArray(raw.industries)
        ? raw.industries
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                    ...(item?.icon ? { icon: item.icon } : {}),
                  }
            )
            .filter((item) => item.title)
        : [],
      developmentProcess: Array.isArray(raw.developmentProcess || raw.development_process)
        ? (raw.developmentProcess || raw.development_process)
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                  }
            )
            .filter((item) => item.title)
        : [],
      whyChooseUs: Array.isArray(raw.whyChooseUs || raw.why_choose_us)
        ? (raw.whyChooseUs || raw.why_choose_us)
            .map((item) =>
              typeof item === 'string'
                ? { title: item.trim(), description: '' }
                : {
                    title: String(item?.title || item?.name || '').trim(),
                    description: String(item?.description || item?.desc || '').trim(),
                  }
            )
            .filter((item) => item.title)
        : [],
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: raw.status || 'active',
    };

    const mainMode = raw.main_category_mode || raw.mainCategoryMode || 'existing';
    const categoryId = Number(raw.categoryId ?? raw.category_id);
    if (mainMode === 'existing' && Number.isFinite(categoryId) && categoryId > 0) {
      payload.categoryId = categoryId;
    } else if (mainMode === 'new') {
      const mainName = String(
        raw.new_main_category_name || raw.newMainCategoryName || raw.mainCategoryName || ''
      ).trim();
      if (mainName) {
        payload.mainCategoryName = mainName;
        const mainDesc = raw.new_main_category_description || raw.newMainCategoryDescription;
        if (mainDesc) payload.newMainCategory = { name: mainName, description: mainDesc };
      }
    } else if (Number.isFinite(categoryId) && categoryId > 0) {
      payload.categoryId = categoryId;
    }

    const starting =
      raw.startingPrice !== undefined && raw.startingPrice !== '' && raw.startingPrice !== null
        ? raw.startingPrice
        : raw.starting_price !== undefined && raw.starting_price !== '' && raw.starting_price !== null
          ? raw.starting_price
          : undefined;
    if (starting !== undefined) payload.startingPrice = Number(starting);

    // Drop empty-string optionals so validators don't reject them
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '' || payload[key] === null) delete payload[key];
    });

    return payload;
  }

  if (endpoint === 'products') {
    const toList = (v) => {
      if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
      if (typeof v === 'string' && v.trim()) {
        return v.split(',').map((s) => s.trim()).filter(Boolean);
      }
      return [];
    };

    const title = String(raw.title || raw.name || '').trim();
    const descriptionRaw = String(raw.description || raw.short_description || '').trim();
    const description =
      descriptionRaw.length >= 10
        ? descriptionRaw
        : descriptionRaw
          ? `${descriptionRaw}. Product overview from AppZ Makers.`
          : 'Product overview from AppZ Makers for modern businesses.';

    const statusMap = {
      active: 'published',
      inactive: 'archived',
      published: 'published',
      draft: 'draft',
      archived: 'archived',
    };

    const payload = {
      title,
      description,
      category: raw.category || 'General',
      shortDescription: raw.shortDescription || raw.short_description || null,
      logo: raw.logo || null,
      thumbnail: raw.thumbnail || raw.screenshot || null,
      galleryImages: toList(raw.galleryImages || raw.gallery_images),
      clients: toList(raw.clients),
      relatedServices: toList(raw.relatedServices || raw.related_services),
      liveDemoUrl: raw.liveDemoUrl || raw.live_demo_url || raw.demoLink || raw.demo_link || null,
      videoUrl: raw.videoUrl || raw.video_url || raw.youtubeUrl || raw.youtube_url || null,
      isFeatured: !!(raw.isFeatured ?? raw.is_featured),
      displayOrder: Number(raw.displayOrder ?? raw.display_order) || 0,
      status: statusMap[raw.status] || raw.status || 'draft',
    };

    const slug = String(raw.slug || '').trim();
    if (slug) payload.slug = slug;

    Object.keys(payload).forEach((key) => {
      if (payload[key] === '' || payload[key] === null) delete payload[key];
    });

    return payload;
  }

  if (endpoint === 'case-studies') {
    return mapCaseStudyAdminPayload(raw);
  }

  if (endpoint === 'countries') {
    const toBool = (v, fallback = true) => {
      if (v === undefined || v === null || v === '') return fallback;
      return v === true || v === 'true' || v === 1 || v === '1' || v === 'active';
    };
    return {
      countryName: raw.countryName || raw.country_name,
      countryCode: raw.countryCode || raw.country_code,
      isoCode: raw.isoCode || raw.iso_code || null,
      timezone: raw.timezone || 'UTC',
      currency: raw.currency || '',
      language: raw.language || 'en',
      isActive: toBool(raw.isActive ?? raw.is_active ?? raw.status, true),
    };
  }

  if (endpoint === 'consultants' || endpoint === 'country-managers') {
    const toBool = (v, fallback = false) => {
      if (v === undefined || v === null || v === '') return fallback;
      return v === true || v === 'true' || v === 1 || v === '1' || v === 'active';
    };
    return {
      countryName: String(raw.countryName || raw.country_name || raw.country || '').trim(),
      countryId: raw.countryId || raw.country_id || undefined,
      managerName: raw.managerName || raw.manager_name,
      designation: raw.designation || null,
      email: raw.email,
      phone: raw.phone || null,
      whatsappNumber: raw.whatsappNumber || raw.whatsapp_number || null,
      googleCalendarEmail:
        raw.googleCalendarEmail || raw.google_calendar_email || null,
      profileImage: raw.profileImage || raw.profile_image || null,
      availableSchedule: raw.availableSchedule !== undefined ? raw.availableSchedule : raw.available_schedule,
      isActive: toBool(raw.isActive ?? raw.is_active ?? raw.status, true),
    };
  }

  // Default: convert snake_case keys to camelCase for known patterns
  const out = {};
  Object.entries(raw).forEach(([key, value]) => {
    const camel = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    out[camel] = value;
  });
  return out;
};

export const SETTINGS_UI_MAP = [
  { uiKey: 'company_logo', apiKey: 'companyLogo', label: 'Company Logo', section: 'media' },
  { uiKey: 'home_banner', apiKey: 'homeBanner', label: 'Home Page Banner', section: 'media' },
  { uiKey: 'why_choose_image', apiKey: 'whyChooseImage', label: 'Why Choose Us Image', section: 'media' },
  { uiKey: 'company_profile', apiKey: 'companyProfile', label: 'Company Profile PDF', section: 'media' },
  { uiKey: 'company_tagline', apiKey: 'companyTagline', label: 'Tagline', section: 'company', wide: true },
  {
    uiKey: 'company_short_description',
    apiKey: 'companyShortDescription',
    label: 'Home Hero Short Description',
    section: 'company',
    wide: true,
    multiline: true,
    help: 'Shown under the hero tagline on the Home page.',
  },
  {
    uiKey: 'company_description',
    apiKey: 'companyDescription',
    label: 'About Section Description',
    section: 'company',
    wide: true,
    multiline: true,
    help: 'Long description shown below the “About AppZ Makers” title on the Home page.',
  },
  {
    uiKey: 'why_choose_tagline',
    apiKey: 'whyChooseTagline',
    label: 'Why Choose Us Eyebrow / Tagline',
    section: 'why_choose',
    wide: true,
    placeholder: 'Why Choose Us',
    help: 'Small label shown above the Why Choose Us title.',
  },
  {
    uiKey: 'why_choose_title',
    apiKey: 'whyChooseTitle',
    label: 'Why Choose Us Section Title',
    section: 'why_choose',
    wide: true,
    placeholder: 'Why Choose AppZ Makers',
    help: 'Main heading for the Why Choose Us section.',
  },
  {
    uiKey: 'why_choose_description',
    apiKey: 'whyChooseDescription',
    label: 'Why Choose Us Description',
    section: 'why_choose',
    wide: true,
    multiline: true,
    help: 'Introduction paragraph explaining your key strengths and value proposition.',
  },
  {
    uiKey: 'why_choose_features',
    apiKey: 'whyChooseFeatures',
    label: 'Key Feature Points (JSON or list)',
    section: 'why_choose',
    wide: true,
    isCustom: true,
    help: '4 key strengths displayed as checkmark cards.',
  },
  {
    uiKey: 'mission_title',
    apiKey: 'missionTitle',
    label: 'Mission Title',
    section: 'overview',
    wide: true,
    placeholder: 'Our Mission',
  },
  {
    uiKey: 'mission_content',
    apiKey: 'missionContent',
    label: 'Mission Description / Statement',
    section: 'overview',
    wide: true,
    multiline: true,
    help: 'Detail your company mission statement.',
  },
  {
    uiKey: 'mission_points',
    apiKey: 'missionPoints',
    label: 'Mission Core Pillars (Comma separated)',
    section: 'overview',
    wide: true,
    placeholder: 'Innovate, Empower, Excel',
    help: 'Key pillars displayed at the bottom of the Mission card (comma-separated or items).',
  },
  {
    uiKey: 'vision_title',
    apiKey: 'visionTitle',
    label: 'Vision Title',
    section: 'overview',
    wide: true,
    placeholder: 'Our Vision',
  },
  {
    uiKey: 'vision_content',
    apiKey: 'visionContent',
    label: 'Vision Description / Statement',
    section: 'overview',
    wide: true,
    multiline: true,
    help: 'Detail your company vision statement.',
  },
  {
    uiKey: 'vision_points',
    apiKey: 'visionPoints',
    label: 'Vision Core Pillars (Comma separated)',
    section: 'overview',
    wide: true,
    placeholder: 'Global Reach, Transformative Tech, Trusted Partnership',
    help: 'Key pillars displayed at the bottom of the Vision card (comma-separated or items).',
  },
  {
    uiKey: 'values_title',
    apiKey: 'valuesTitle',
    label: 'Our Values Section Title',
    section: 'overview',
    wide: true,
    placeholder: 'Our Values',
  },
  {
    uiKey: 'values_subtitle',
    apiKey: 'valuesSubtitle',
    label: 'Our Values Subtitle',
    section: 'overview',
    wide: true,
    multiline: true,
    placeholder: 'The core principles that guide everything we do and define who we are.',
  },
  {
    uiKey: 'values_items',
    apiKey: 'valuesItems',
    label: 'Core Value Items',
    section: 'overview',
    wide: true,
    isCustom: true,
    help: 'Company core value cards with title and description.',
  },
  {
    uiKey: 'journey_title',
    apiKey: 'journeyTitle',
    label: 'Our Journey Section Title',
    section: 'journey',
    wide: true,
    placeholder: 'Milestones that shaped AppZ Makers',
  },
  {
    uiKey: 'journey_subtitle',
    apiKey: 'journeySubtitle',
    label: 'Our Journey Subtitle',
    section: 'journey',
    wide: true,
    multiline: true,
    placeholder: 'A decade and a half of engineering breakthroughs, innovation, and trusted partnerships across the globe.',
  },
  {
    uiKey: 'journey_items',
    apiKey: 'journeyItems',
    label: 'Journey Timeline Milestones',
    section: 'journey',
    wide: true,
    isCustom: true,
    help: 'Timeline milestones with Year, Title, and Description.',
  },
  { uiKey: 'copyright_text', apiKey: 'copyrightText', label: 'Copyright Text', section: 'company', wide: true },
  {
    uiKey: 'phone',
    apiKey: 'phoneNumber',
    label: 'Phone',
    section: 'contact',
    placeholder: '0771234567',
    help: 'Enter this format: 0771234567 or +94771234567',
    validate: 'sriLankaMobile',
  },
  { uiKey: 'email', apiKey: 'contactEmail', label: 'Contact Email', section: 'contact', placeholder: 'name@example.com', help: 'Enter a valid email (e.g. name@example.com)', validate: 'email' },
  { uiKey: 'support_email', apiKey: 'supportEmail', label: 'Support Email', section: 'contact', placeholder: 'support@example.com', help: 'Enter a valid email (e.g. support@example.com)', validate: 'email' },
  {
    uiKey: 'whatsapp',
    apiKey: 'whatsappNumber',
    label: 'WhatsApp',
    section: 'contact',
    placeholder: '0771234567',
    help: 'Enter this format: 0771234567 or +94771234567',
    validate: 'sriLankaMobile',
  },
  { uiKey: 'address', apiKey: 'address', label: 'Street Address', section: 'location', wide: true },
  { uiKey: 'city', apiKey: 'city', label: 'City', section: 'location' },
  { uiKey: 'state', apiKey: 'state', label: 'State / Province', section: 'location' },
  { uiKey: 'country', apiKey: 'country', label: 'Country', section: 'location' },
  { uiKey: 'postal_code', apiKey: 'postalCode', label: 'Postal Code', section: 'location' },
  {
    uiKey: 'google_map_embed',
    apiKey: 'googleMapEmbed',
    label: 'Google Map Embed URL',
    section: 'location',
    wide: true,
    multiline: true,
    help: 'Paste the Google Maps embed URL (or full iframe HTML). Shown on the Contact page.',
  },
  { uiKey: 'linkedin', apiKey: 'linkedin', label: 'LinkedIn', section: 'social' },
  { uiKey: 'facebook', apiKey: 'facebook', label: 'Facebook', section: 'social' },
  { uiKey: 'instagram', apiKey: 'instagram', label: 'Instagram', section: 'social' },
  { uiKey: 'youtube', apiKey: 'youtube', label: 'YouTube', section: 'social' },
  { uiKey: 'tiktok', apiKey: 'tiktok', label: 'TikTok', section: 'social' },
  { uiKey: 'twitter', apiKey: 'x', label: 'Twitter (X)', section: 'social' },
];

/** Normalize public settings for UI (camelCase + snake_case aliases). */
export const normalizePublicSettings = (raw = {}) => {
  const s = raw?.data?.data || raw?.data || raw || {};
  const mapEmbed =
    s.googleMapEmbed ||
    s.google_map_embed ||
    s.map_embed ||
    s.mapEmbed ||
    '';
  let mapSrc = mapEmbed;
  if (typeof mapEmbed === 'string' && mapEmbed.includes('<iframe')) {
    const match = mapEmbed.match(/src=["']([^"']+)["']/i);
    if (match?.[1]) mapSrc = match[1];
  }
  return {
    ...s,
    companyName: s.companyName || s.company_name || 'AppZ Makers',
    companyTagline: s.companyTagline || s.company_tagline || '',
    companyShortDescription:
      s.companyShortDescription || s.company_short_description || '',
    companyDescription: s.companyDescription || s.company_description || '',
    whyChooseTagline: s.whyChooseTagline || s.why_choose_tagline || '',
    whyChooseTitle: s.whyChooseTitle || s.why_choose_title || '',
    whyChooseDescription: s.whyChooseDescription || s.why_choose_description || '',
    whyChooseImage: s.whyChooseImage || s.why_choose_image || '',
    whyChooseFeatures: s.whyChooseFeatures ?? s.why_choose_features ?? null,
    overviewTitle: s.overviewTitle || s.overview_title || '',
    overviewSubtitle: s.overviewSubtitle || s.overview_subtitle || '',
    missionTitle: s.missionTitle || s.mission_title || '',
    missionContent: s.missionContent || s.mission_content || '',
    missionPoints: s.missionPoints ?? s.mission_points ?? null,
    visionTitle: s.visionTitle || s.vision_title || '',
    visionContent: s.visionContent || s.vision_content || '',
    visionPoints: s.visionPoints ?? s.vision_points ?? null,
    valuesTitle: s.valuesTitle || s.values_title || 'Our Values',
    valuesSubtitle: s.valuesSubtitle || s.values_subtitle || 'The core principles that guide everything we do and define who we are.',
    valuesItems: s.valuesItems ?? s.values_items ?? null,
    journeyTitle: s.journeyTitle || s.journey_title || '',
    journeySubtitle: s.journeySubtitle || s.journey_subtitle || '',
    journeyItems: s.journeyItems ?? s.journey_items ?? null,
    pageBanners: s.pageBanners ?? s.page_banners ?? {},
    companyLogo: s.companyLogo || s.company_logo || '',
    homeBanner: s.homeBanner || s.home_banner || '',
    companyProfile: s.companyProfile || s.company_profile || '',
    phone: s.phoneNumber || s.phone || s.phone_number || '',
    email: s.contactEmail || s.email || s.contact_email || '',
    supportEmail: s.supportEmail || s.support_email || '',
    whatsapp: s.whatsappNumber || s.whatsapp || s.whatsapp_number || '',
    address: s.address || '',
    city: s.city || '',
    state: s.state || '',
    country: s.country || '',
    postalCode: s.postalCode || s.postal_code || '',
    website: s.website || '',
    linkedin: s.linkedin || '',
    facebook: s.facebook || '',
    instagram: s.instagram || '',
    youtube: s.youtube || '',
    tiktok: s.tiktok || '',
    twitter: s.x || s.twitter || '',
    copyrightText: s.copyrightText || s.copyright_text || '',
    privacyPolicyUrl: s.privacyPolicyUrl || s.privacy_policy_url || '/privacy',
    termsUrl: s.termsUrl || s.terms_url || '/terms',
    mapEmbed: mapSrc,
    defaultMetaTitle: s.defaultMetaTitle || s.default_meta_title || '',
    defaultMetaDescription: s.defaultMetaDescription || s.default_meta_description || '',
  };
};

export const formatSettingsAddress = (settings = {}) => {
  const s = normalizePublicSettings(settings);
  return [s.address, s.city, s.state, s.country, s.postalCode ? String(s.postalCode) : '']
    .filter(Boolean)
    .join(', ')
    .replace(/,\s*,/g, ', ');
};

export const settingsFromApi = (settings = {}) => {
  const ui = {};
  SETTINGS_UI_MAP.forEach(({ uiKey, apiKey }) => {
    ui[uiKey] = settings[apiKey] ?? settings[uiKey] ?? '';
  });
  return ui;
};

export const settingsToApi = (form = {}) => {
  const api = {};
  SETTINGS_UI_MAP.forEach(({ uiKey, apiKey }) => {
    if (form[uiKey] !== undefined) {
      let val = form[uiKey];
      if ((uiKey === 'mission_points' || uiKey === 'vision_points') && typeof val === 'string') {
        val = val
          .split(/[,|\n]+/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
      api[apiKey] = val;
    }
  });
  return api;
};

export const mapCaseStudyToPortfolio = (cs) => {
  if (!cs) return cs;
  const mapped = mapCaseStudyToPublic(cs);
  return {
    ...mapped,
    technology: mapped.technology || mapped.service || mapped.industry,
    description: mapped.outcome || mapped.solution || mapped.challenge || mapped.short_description,
    gallery: mapped.gallery,
  };
};

const STATUS_TOGGLE_MAP = {
  services: { active: 'inactive', inactive: 'active', draft: 'active' },
  products: { published: 'draft', draft: 'published', archived: 'draft' },
  'case-studies': { published: 'draft', draft: 'published', archived: 'draft' },
  team: { active: 'inactive', inactive: 'active' },
  teams: { active: 'inactive', inactive: 'active' },
  events: { published: 'draft', draft: 'published', completed: 'draft', cancelled: 'draft' },
  blogs: { published: 'draft', draft: 'published', archived: 'draft' },
  testimonials: { published: 'pending', pending: 'published', approved: 'published', rejected: 'pending' },
  faqs: { published: 'draft', draft: 'published', archived: 'draft' },
  directors: { active: 'inactive', inactive: 'active' },
  awards: { active: 'inactive', inactive: 'active' },
  partners: { active: 'inactive', inactive: 'active' },
  asr: { active: 'inactive', inactive: 'active' },
  startups: { active: 'inactive', inactive: 'active' },
  'legal-pages': { published: 'draft', draft: 'published', archived: 'draft' },
  managers: { active: 'inactive', inactive: 'active' },
  jobs: { published: 'draft', draft: 'published', closed: 'draft', archived: 'draft' },
  consultants: { active: 'inactive', inactive: 'active' },
  'country-managers': { active: 'inactive', inactive: 'active' },
  'job-applications': {
    applied: 'under_review',
    under_review: 'shortlisted',
    shortlisted: 'interview_scheduled',
    interview_scheduled: 'hired',
    hired: 'applied',
    rejected: 'applied',
    withdrawn: 'applied',
  },
  job_applications: {
    applied: 'under_review',
    under_review: 'shortlisted',
    shortlisted: 'interview_scheduled',
    interview_scheduled: 'hired',
    hired: 'applied',
    rejected: 'applied',
    withdrawn: 'applied',
  },
};

export const getNextStatus = (endpoint, current) => {
  const map = STATUS_TOGGLE_MAP[endpoint];
  if (!map) return current === 'active' || current === 'published' ? 'inactive' : 'active';
  return map[current] || (current === 'active' || current === 'published' ? 'inactive' : 'active');
};

export const STATUS_PATCH_ENDPOINTS = new Set([
  'services',
  'products',
  'case-studies',
  'team',
  'teams',
  'events',
  'blogs',
  'testimonials',
  'faqs',
  'directors',
  'awards',
  'partners',
  'asr',
  'startups',
  'legal-pages',
  'managers',
  'jobs',
  'consultants',
  'country-managers',
  'job-applications',
  'job_applications',
  'enquiries',
  'project-enquiries',
  'project_enquiries',
  'quotation-requests',
  'quotation_requests',
  'quotations',
  'product-requests',
  'product_requests',
]);
