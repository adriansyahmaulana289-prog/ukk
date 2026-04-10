# TODO: Fitur Komentar Product

## Information Gathered:
- Products di shop.html & index.html (.pro with data-name)
- Login user untuk author
- Star ratings static

## Plan:
1. script.js: initComments(), loadComments(productName), addComment(productName, text)
2. localStorage['productComments'] = {productName: [{user, text, date}]}
3. Dynamic insert .comments-section di bawah .des setiap .pro
4. Input komentar + list (login required)

## Dependent Files:
- script.js (logic)
- style.css (styles .comments-section)

## Followup:
- Test: Login → shop.html → komentar → refresh → persist
- Update TODO
- Demo

OK to proceed with edits?
