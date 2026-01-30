import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Exporta un elemento HTML a PDF
 * @param {string} elementId - ID del elemento a exportar
 * @param {string} fileName - Nombre del archivo PDF (sin extensión)
 * @param {string} title - Título para el encabezado del PDF
 */
export async function exportToPdf(elementId, fileName, title = '') {
    const element = document.getElementById(elementId);

    if (!element) {
        console.error(`Elemento con ID "${elementId}" no encontrado`);
        return;
    }

    try {
        // Configuración para mejor calidad
        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');

        // Calcular dimensiones
        const imgWidth = 280; // A4 landscape width en mm (menos márgenes)
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        // Crear PDF en landscape para tablas de horarios
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        // Agregar título si se proporciona
        if (title) {
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text(title, pageWidth / 2, 15, { align: 'center' });
        }

        // Agregar fecha de generación
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        const fecha = new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        pdf.text(`Generado: ${fecha}`, pageWidth - 15, 15, { align: 'right' });

        // Centrar la imagen
        const xOffset = (pageWidth - imgWidth) / 2;
        const yOffset = title ? 25 : 15;

        // Verificar si la imagen cabe en una página
        if (imgHeight + yOffset > pageHeight - 10) {
            // Si es muy larga, ajustar el ancho para que quepa
            const adjustedHeight = pageHeight - yOffset - 10;
            const adjustedWidth = (canvas.width * adjustedHeight) / canvas.height;
            const adjustedXOffset = (pageWidth - adjustedWidth) / 2;
            pdf.addImage(imgData, 'PNG', adjustedXOffset, yOffset, adjustedWidth, adjustedHeight);
        } else {
            pdf.addImage(imgData, 'PNG', xOffset, yOffset, imgWidth, imgHeight);
        }

        // Descargar el PDF
        pdf.save(`${fileName}.pdf`);

        return true;
    } catch (error) {
        console.error('Error al exportar a PDF:', error);
        throw error;
    }
}
