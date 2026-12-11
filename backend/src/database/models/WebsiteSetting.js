import { DataTypes } from 'sequelize';
import BaseModel from './BaseModel.js';

/**
 * WebsiteSetting — single-row CMS settings for the public website.
 * Table: website_settings
 */
class WebsiteSetting extends BaseModel {
  static initModel(sequelize) {
    WebsiteSetting.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          primaryKey: true,
        },
        companyName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          defaultValue: 'AppZ Makers',
          field: 'company_name',
        },
        companyTagline: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'company_tagline',
        },
        companyShortDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'company_short_description',
        },
        companyDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'company_description',
        },
        companyLogo: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'company_logo',
        },
        favicon: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        homeBanner: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'home_banner',
        },
        companyProfile: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'company_profile',
        },
        whyChooseTagline: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'why_choose_tagline',
        },
        whyChooseTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'why_choose_title',
        },
        whyChooseDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'why_choose_description',
        },
        whyChooseImage: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'why_choose_image',
        },
        whyChooseFeatures: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'why_choose_features',
        },
        overviewTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'overview_title',
        },
        overviewSubtitle: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'overview_subtitle',
        },
        missionTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'mission_title',
        },
        missionContent: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'mission_content',
        },
        missionPoints: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'mission_points',
        },
        visionTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'vision_title',
        },
        visionContent: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'vision_content',
        },
        visionPoints: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'vision_points',
        },
        valuesTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'values_title',
        },
        valuesSubtitle: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'values_subtitle',
        },
        valuesItems: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'values_items',
        },
        journeyTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'journey_title',
        },
        journeySubtitle: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'journey_subtitle',
        },
        journeyItems: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'journey_items',
        },
        pageBanners: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'page_banners',
        },
        contactEmail: {
          type: DataTypes.STRING(191),
          allowNull: true,
          field: 'contact_email',
          validate: {
            isEmailOrEmpty(value) {
              if (value && value.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                throw new Error('Must be a valid email address');
              }
            },
          },
        },
        supportEmail: {
          type: DataTypes.STRING(191),
          allowNull: true,
          field: 'support_email',
        },
        phoneNumber: {
          type: DataTypes.STRING(30),
          allowNull: true,
          field: 'phone_number',
        },
        whatsappNumber: {
          type: DataTypes.STRING(30),
          allowNull: true,
          field: 'whatsapp_number',
        },
        address: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        city: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        state: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(100),
          allowNull: true,
          defaultValue: 'India',
        },
        postalCode: {
          type: DataTypes.STRING(20),
          allowNull: true,
          field: 'postal_code',
        },
        googleMapEmbed: {
          type: DataTypes.TEXT,
          allowNull: true,
          field: 'google_map_embed',
        },
        businessHours: {
          type: DataTypes.JSON,
          allowNull: true,
          field: 'business_hours',
        },
        facebook: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        instagram: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        linkedin: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        youtube: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        tiktok: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        x: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        github: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        website: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        primaryColor: {
          type: DataTypes.STRING(20),
          allowNull: true,
          defaultValue: '#0F766E',
          field: 'primary_color',
        },
        secondaryColor: {
          type: DataTypes.STRING(20),
          allowNull: true,
          defaultValue: '#134E4A',
          field: 'secondary_color',
        },
        copyrightText: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'copyright_text',
        },
        privacyPolicyUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'privacy_policy_url',
        },
        termsUrl: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'terms_url',
        },
        defaultMetaTitle: {
          type: DataTypes.STRING(255),
          allowNull: true,
          field: 'default_meta_title',
        },
        defaultMetaDescription: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'default_meta_description',
        },
        defaultMetaKeywords: {
          type: DataTypes.STRING(500),
          allowNull: true,
          field: 'default_meta_keywords',
        },
      },
      {
        sequelize,
        modelName: 'WebsiteSetting',
        tableName: 'website_settings',
        ...BaseModel.baseOptions(),
      }
    );

    return WebsiteSetting;
  }

  static associate() {}
}

export default WebsiteSetting;
