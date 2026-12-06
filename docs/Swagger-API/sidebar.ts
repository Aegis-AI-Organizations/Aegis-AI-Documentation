import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const sidebar: SidebarsConfig = {
  apisidebar: [
    {
      type: "doc",
      id: "Swagger-API/aegis-ai-gateway-api",
    },
    {
      type: "category",
      label: "Authentication",
      link: {
        type: "doc",
        id: "Swagger-API/authentication",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/authenticate-and-establish-a-session",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/rotate-session-tokens",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/activate-invited-account",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/terminate-current-session",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-current-session-profile",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/update-personal-profile",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "Swagger-API/remove-profile-avatar",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "Swagger-API/change-account-email",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "Swagger-API/change-account-password",
          className: "api-method put",
        },
      ],
    },
    {
      type: "category",
      label: "Pentest Operations",
      link: {
        type: "doc",
        id: "Swagger-API/pentest-operations",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/list-pentest-operations",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/initialize-a-pentest-workflow",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-specific-scan-status",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/download-pdf-pentest-report",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/universal-scan-status-stream-sse",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/mission-specific-status-stream-sse",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-topology",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-latest-topology",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-infrastructure-topology",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Vulnerabilities",
      link: {
        type: "doc",
        id: "Swagger-API/vulnerabilities",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/retrieve-discoveries-for-a-scan",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-technical-evidences",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Administration",
      link: {
        type: "doc",
        id: "Swagger-API/administration",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/list-accessible-companies",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/register-a-new-company",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/atomic-client-onboarding",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/search-for-companies",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/search-for-users",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/administrative-user-creation",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-system-audit-trails",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/real-time-team-updates-sse",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/list-company-collaborators",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/invite-a-collaborator",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/deactivate-a-collaborator",
          className: "api-method delete",
        },
        {
          type: "doc",
          id: "Swagger-API/change-a-collaborator-role",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "Swagger-API/change-a-collaborator-status",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-change-a-user-role",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-change-a-user-status",
          className: "api-method patch",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-current-company",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/update-current-company",
          className: "api-method put",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-retrieve-latest-topology",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Billing & Finance",
      link: {
        type: "doc",
        id: "Swagger-API/billing-finance",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/get-current-token-balance",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-transaction-history",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/usage-analytics",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/adjust-company-balance",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-view-of-company-balance",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-view-of-company-ledger",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-view-of-company-usage",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Platform",
      link: {
        type: "doc",
        id: "Swagger-API/platform",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/retrieve-platform-health-status-k-8-s",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-platform-health-status",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-root-metadata",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/generate-presigned-upload-url-user",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/download-agent-install-script",
          className: "api-method get",
        },
      ],
    },
    {
      type: "category",
      label: "Agent Operations",
      link: {
        type: "doc",
        id: "Swagger-API/agent-operations",
      },
      items: [
        {
          type: "doc",
          id: "Swagger-API/register-a-new-remote-agent",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/update-agent-operational-status",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/generate-presigned-upload-url",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/list-company-agents",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/retrieve-agent-status-summary",
          className: "api-method get",
        },
        {
          type: "doc",
          id: "Swagger-API/rotate-company-deployment-token",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/revoke-company-deployment-token",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-rotate-company-deployment-token",
          className: "api-method post",
        },
        {
          type: "doc",
          id: "Swagger-API/admin-revoke-company-deployment-token",
          className: "api-method post",
        },
      ],
    },
  ],
};

export default sidebar.apisidebar;
