GET {{base}}/
HTTP 200
[Asserts]
header "Content-Security-Policy" contains "frame-ancestors 'none'"
body contains "StatBox"

GET {{base}}/privacy
HTTP 200
[Asserts]
body contains "<link rel=\"canonical\" href=\"https://statbox.live/privacy\"/>"

GET {{base}}/terms
HTTP 200
[Asserts]
body contains "<link rel=\"canonical\" href=\"https://statbox.live/terms\"/>"

GET {{base}}/api/health
HTTP 200
[Asserts]
body == "{\"status\":\"ok\"}"

GET {{base}}/robots.txt
HTTP 200

GET {{base}}/widget/not-a-payload
HTTP 200

GET {{base}}/api/summoner/N4IgDghgJlCWB2BzEAuEANAtALwE4C0A3AfQEkAjbAK3wFV4ALAZ3IHUAbJgUwGMAZcgHcq8KABUwAcQAM+AJ7x0AeVgAzAOwA1TAGsIAFghyexABzTiSyVAMAhJcQCMAe2KbpXAC5glAR1h8AB6OAFKCtgCsAMoAzORcABKs0kyOCQByXCr4XABiAK7qiAAKjuyBsBGeUACCgpI8tgCcsABMgQBKmACKrVRgALbk+YJivti0Yoi1DKwA0pit+p6I2IjotjFMxFS4HRAxpFQAwqyqXDWq+DWemB1yA9LwpvpRciExUE1iUAmmAJo8cj6BjFKKSbq1XBiDqkKDFJoAWWcckEsEctECxDm2AghH0znUcmkUXO6XU7GO+V80kkuVyEVoTER-3wzlURxC6j4uEIxUI3GKmlYUXxEWkEWI5BqAFF0FB8lRyKp0ojBJ5aLkLOhyDFpMdcrh-lElAkwKpiMV8pFCMcOuxnIiuN0QoMekxYM4IpJMOpPLkaugQuxcpgGLhSExNL5JCEmq0QhByBAot1EOQQrkZXxY8dEUwYlFSOgeFF2OlfYjurg5jUas50k1fHI+PhcBBWK1uupBOQmup1Pg5ojJJpEFw4xFTOpugARYgJJS0PikGWqeBgM4JCCBOQANgPhHYPeKMUEglyfvIpZ0Yh4uTE+GOtjmJT3NT33SXmh4glYx2ORB-lIYp9FwEJigSdhSDwLg8QSKBJlMRBwN8bkOiaOZJCoGUB30Rx1kRXxingORTECJg+AFORbFgQRSFyQRnEvXBkAAGnAfJ8lgKBUBACABMEoThJE0SxPEiTJKkkAON8fIuHkvimGcB0ZJAXAuEQT14D4mVaFYNSmE8OR2C4PieHYCAmA9HgQAAXyAA
HTTP 400
