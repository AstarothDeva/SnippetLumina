## My system: SnippetLumina - Code Snippet Library

**Developer:** Chad Harley Roxas ((BSIT-3B))

### The problem in my own words
IT students often reuse the same code in different projects, such as database connections, form validation, and login functions. However, these codes are usually saved in different folders, chat messages, or old projects, making them difficult to find. SnippetLumina will provide one place where students can save, organize, search, and share useful pieces of code.

### Roles   
| Role | What they can do |
| --- | --- |
| Member | Log in and manage their own snippets, save their own code snippets, edit or delete them, organize them using languages and tags, and share them with others. |
| Admin | Manage the available programming languages and tags, and remove public snippets that have been reported. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Users | user_id, username, password, role |
| Snippets | snippet_id, user_id, language_id, title, code, visibility, share_token, created_at |
| Languages | language_id, name|
| Tags | tag_id, name |
| Snippet_Tags | Connects snippets and tags |
| Stars |star_id, user_id, snippet_id|
| Reports | report_id, user_id, snippet_id, reason, status, created_at |

### Key feature
Members can choose whether their code snippets are private, shared through a link, or public. Other members can search public snippets by tag and sort them by the number of stars. PHP must check these rules to make sure users cannot access private snippets or give multiple stars to the same snippet.

### Rules (who can do what)
- Members can create, edit, and delete only their own snippets.
- Members can only view private snippets that they own.
- Anyone with the correct link can view a shared snippet.
- All members can view public snippets.
- Each member can give only one star to the same snippet.
- Admins can manage programming languages and tags.
- Admins can remove public snippets that have been reported.
- PHP must check user permissions before allowing access or changes to snippets.