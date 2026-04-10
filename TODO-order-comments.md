# TODO: Fitur Komen Order Item di Profile + Tampil Shop

**Information Gathered:**
- checkout.html saves orders.items array
- profile.html shows user orders (filter nama)
- script.js productComments {productName: []}
- admin updates status Dikirim

**Plan:**
1. profile.html loadUserOrders(): for 'Dikirim' → show items list + comment input/button per item
2. script.js addOrderItemComment(orderId, itemName, text): append to productComments[itemName]
3. shop.js loadComments(): show all (general + order comments)

**Dependent files:**
- profile.html
- script.js

**Follow-up:**
- Test checkout→admin Dikirim→profile comment→shop see

