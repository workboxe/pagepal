// Opens the browser's print dialog for the receipt, where it can be saved as a PDF.
export async function saveReceipt(html: string) {
  document.getElementById("receipt")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "receipt";
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
  };
  frame.srcdoc = html;
  document.body.appendChild(frame);
  return true;
}
