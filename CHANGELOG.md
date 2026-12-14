# Change log

## 9.2.1

Fix to 9.2.0: the patched SCSS stylesheet did not build due to a name clash.

## 9.2.0

Updated installation script to work with latest hmpps-template-typescript project.

## 9.1.0

Caseload `type` field is labelled as deprecated since it is made up when loading from manage-users api.
Improvement to accessibility of fallback header component.

## 9.0.0

The `retrieveCaseLoadData` middleware is used to provide user caseload data retrieved from the Micro-Frontend
Components service. There is, however a fallback mechanism to retrieve this data from an alternative source if,
for whatever reason, the Micro-Frontend Components service is unavailable.

In this major release, we have made a change to the setup of the `retrieveCaseLoadData` middleware to replace
the fallback dependency on Prison API with HMPPS Manage Users API as part of NOMIS Exit work. The Prison API
surfaces data directly from the NOMIS database; HMPPS Manage Users API is the strategic replacement.

If you use this middleware, update its configuration: replace `prisonApiConfig` with `manageUsersApiConfig`,
and pass your HMPPS Manage Users API configuration (for example, `config.apis.manageUsersApi`) or set this
configuration up if you don't already have the dependency.  There is no additional role requirement
for your client.

## 8.1.0

Adds an opt-in `caseloadChangeNotification` request option. When set to `true`, the MFE is asked to notify (via the
change caseload link) when the user changes caseload. Defaults to `false`, so existing requests are unchanged.

## 8.0.0

Drops official support for node 22 because testing pipeline no longer ensures it works.

## 7.0.0

Fallback components, used when the micro-frontend components service cannot be accessed, have been updated.
Client applications based on `hmpps-template-typescript` using this library to render components
should not need any updates.

Template context variable `name` was changed to `initialisedName` and
`authUrl` & `supportUrl` have hard-coded defaults when not provided.

## 6.4.2

Maintenance release with minor change to node type dependency.

## 6.4.1 and older

Change log was not maintained here. See github releases.
