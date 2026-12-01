/**
 * src/servicios/generadores/GeneradorPDF.js
 * -----------------------------------------------------------------------------
 * Generador concreto de reportes en PDF usando la libreria "pdfkit".
 *
 * Caracteristicas:
 *   - Se genera TODO el PDF en memoria (Buffer) antes de responder. Asi, si algo
 *     falla a mitad de la generacion, NUNCA se envia un PDF incompleto.
 *   - Fuente estandar Helvetica (soporta Latin-1): tildes y enes correctas.
 *   - Paginacion con pie de pagina "Pagina X de Y".
 *   - Control de salto de pagina para que ningun texto quede cortado/superpuesto.
 * -----------------------------------------------------------------------------
 */

const PDFDocument = require('pdfkit');
const GeneradorReporte = require('./GeneradorReporte');

// Colores de la paleta del reporte (formato hexadecimal).
const COLOR_TITULO = '#1F3864';
const COLOR_ENCABEZADO = '#2E5496';
const COLOR_TEXTO = '#222222';
const COLOR_ETIQUETA = '#555555';
const COLOR_LINEA = '#BBBBBB';

class GeneradorPDF extends GeneradorReporte {
  /** @returns {string} */
  get tipo() {
    return 'pdf';
  }

  /** @returns {string} */
  get tipoContenido() {
    return 'application/pdf';
  }

  /** @returns {string} */
  get extension() {
    return 'pdf';
  }

  /**
   * Genera el PDF completo y lo devuelve como Buffer.
   * @param {Array<Object>} filas
   * @param {Object} meta
   * @returns {Promise<Buffer>}
   */
  generar(filas, meta) {
    return new Promise((resolver, rechazar) => {
      try {
        // bufferPages:true permite recorrer luego todas las paginas para el pie.
        const doc = new PDFDocument({
          size: 'A4',
          margin: 50,
          bufferPages: true,
          info: {
            Title: 'Reporte de Personas',
            Author: 'Microservicio de Reportes (SENA)'
          }
        });

        // Recolecta los fragmentos del PDF en un arreglo de Buffers.
        const fragmentos = [];
        doc.on('data', (fragmento) => fragmentos.push(fragmento));
        doc.on('end', () => resolver(Buffer.concat(fragmentos)));
        doc.on('error', (error) => rechazar(error));

        // 1) Encabezado.
        this._dibujarEncabezado(doc, meta, filas);

        // 2) Cuerpo con las personas.
        this._dibujarPersonas(doc, filas);

        // 3) Pie de pagina "Pagina X de Y" (despues de todo el contenido).
        this._dibujarPiesDePagina(doc);

        // 4) Cierra el documento (dispara el evento 'end').
        doc.end();
      } catch (error) {
        rechazar(error);
      }
    });
  }

  /**
   * Formatea una fecha como "DD/MM/AAAA HH:mm:ss".
   * @param {Date} fecha
   * @returns {string}
   */
  _formatearFecha(fecha) {
    const f = fecha instanceof Date ? fecha : new Date(fecha);
    const dd = String(f.getDate()).padStart(2, '0');
    const mm = String(f.getMonth() + 1).padStart(2, '0');
    const aa = f.getFullYear();
    const hh = String(f.getHours()).padStart(2, '0');
    const mi = String(f.getMinutes()).padStart(2, '0');
    const ss = String(f.getSeconds()).padStart(2, '0');
    return `${dd}/${mm}/${aa} ${hh}:${mi}:${ss}`;
  }

  /**
   * Espacio vertical disponible (limite inferior util, dejando zona de pie).
   * @param {PDFDocument} doc
   * @returns {number}
   */
  _limiteInferior(doc) {
    // Se reservan 40 px extra para que el contenido no choque con el pie.
    return doc.page.height - doc.page.margins.bottom - 40;
  }

  /**
   * Si no hay espacio suficiente, agrega una pagina nueva.
   * @param {PDFDocument} doc
   * @param {number} alturaNecesaria
   */
  _asegurarEspacio(doc, alturaNecesaria) {
    if (doc.y + alturaNecesaria > this._limiteInferior(doc)) {
      doc.addPage();
    }
  }

  /**
   * Dibuja el encabezado del reporte (titulo, fecha, correo y total).
   */
  _dibujarEncabezado(doc, meta, filas) {
    const total = Array.isArray(filas) ? filas.length : 0;

    doc.fillColor(COLOR_TITULO)
      .font('Helvetica-Bold')
      .fontSize(20)
      .text('Reporte de Personas', { align: 'center' });

    doc.moveDown(0.3);

    doc.fillColor(COLOR_TEXTO)
      .font('Helvetica')
      .fontSize(10)
      .text(`Fecha y hora de generación: ${this._formatearFecha(meta.fechaGeneracion)}`, { align: 'center' });

    doc.text(`Generado por: ${meta.correo || 'Desconocido'}`, { align: 'center' });
    doc.text(`Total de personas: ${total}`, { align: 'center' });

    doc.moveDown(0.6);

    // Linea separadora del encabezado.
    const y = doc.y;
    doc.moveTo(doc.page.margins.left, y)
      .lineTo(doc.page.width - doc.page.margins.right, y)
      .strokeColor(COLOR_ENCABEZADO)
      .lineWidth(1.5)
      .stroke();

    doc.moveDown(0.8);
  }

  /**
   * Dibuja la lista completa de personas (con sus telefonos y perfiles).
   */
  _dibujarPersonas(doc, filas) {
    // Caso sin personas: mensaje explicito.
    if (!Array.isArray(filas) || filas.length === 0) {
      doc.fillColor(COLOR_ETIQUETA)
        .font('Helvetica-Oblique')
        .fontSize(12)
        .text('No hay personas registradas.', { align: 'center' });
      return;
    }

    filas.forEach((persona, indice) => {
      this._dibujarPersona(doc, persona, indice + 1);
    });
  }

  /**
   * Dibuja una persona (con control de salto de pagina).
   */
  _dibujarPersona(doc, persona, numero) {
    // Se estima la altura del bloque para decidir si salta de pagina.
    const lineasTelefonos = (persona.telefonos.length || 1);
    const lineasPerfiles = (persona.perfiles.length || 1);
    const alturaEstimada = 78 + (lineasTelefonos + lineasPerfiles) * 16;

    this._asegurarEspacio(doc, alturaEstimada);

    // --- Nombre completo ---
    doc.fillColor(COLOR_ENCABEZADO)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(`${numero}. ${persona.nombreCompleto}`, { width: this._anchoUtil(doc) });

    // --- Fecha de nacimiento, edad y ciudad ---
    doc.fillColor(COLOR_TEXTO)
      .font('Helvetica')
      .fontSize(10)
      .text(
        `Fecha de nacimiento: ${persona.fechaNacimiento}   |   Edad: ${persona.edad}   |   Ciudad: ${persona.ciudad}`,
        { width: this._anchoUtil(doc) }
      );

    doc.moveDown(0.2);

    // --- Teléfonos ---
    this._dibujarEtiqueta(doc, 'Teléfonos:');
    if (persona.telefonos.length === 0) {
      this._dibujarSinRegistros(doc);
    } else {
      persona.telefonos.forEach((telefono) => {
        this._asegurarEspacio(doc, 16);
        doc.fillColor(COLOR_TEXTO)
          .font('Helvetica')
          .fontSize(10)
          .text(
            `   - Número: ${telefono.numero}   |   Tipo: ${telefono.tipo}   |   Estado: ${telefono.activo ? 'Activo' : 'Inactivo'}`,
            { width: this._anchoUtil(doc) }
          );
      });
    }

    doc.moveDown(0.2);

    // --- Perfiles sociales ---
    this._dibujarEtiqueta(doc, 'Perfiles sociales:');
    if (persona.perfiles.length === 0) {
      this._dibujarSinRegistros(doc);
    } else {
      persona.perfiles.forEach((perfil) => {
        this._asegurarEspacio(doc, 16);
        doc.fillColor(COLOR_TEXTO)
          .font('Helvetica')
          .fontSize(10)
          .text(`   - Red: ${perfil.red}   |   Perfil: ${perfil.url}`, { width: this._anchoUtil(doc) });
      });
    }

    doc.moveDown(0.5);
    this._asegurarEspacio(doc, 20);

    // Linea divisoria entre personas.
    const y = doc.y;
    doc.moveTo(doc.page.margins.left, y)
      .lineTo(doc.page.width - doc.page.margins.right, y)
      .strokeColor(COLOR_LINEA)
      .lineWidth(0.5)
      .stroke();
    doc.moveDown(0.5);
  }

  /**
   * Ancho util de la pagina (sin margenes).
   */
  _anchoUtil(doc) {
    return doc.page.width - doc.page.margins.left - doc.page.margins.right;
  }

  /**
   * Dibuja una etiqueta pequena (por ejemplo "Telefonos:").
   */
  _dibujarEtiqueta(doc, texto) {
    this._asegurarEspacio(doc, 16);
    doc.fillColor(COLOR_ETIQUETA)
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(texto, { width: this._anchoUtil(doc) });
  }

  /**
   * Dibuja el texto "Sin registros" para quien no tiene telefonos o perfiles.
   */
  _dibujarSinRegistros(doc) {
    this._asegurarEspacio(doc, 16);
    doc.fillColor(COLOR_ETIQUETA)
      .font('Helvetica-Oblique')
      .fontSize(10)
      .text('   - Sin registros', { width: this._anchoUtil(doc) });
  }

  /**
   * Recorre todas las paginas y dibuja el pie "Pagina X de Y".
   * Se hace al final para conocer el total de paginas (bufferPages).
   */
  _dibujarPiesDePagina(doc) {
    const rango = doc.bufferedPageRange();
    const total = rango.count;

    for (let i = 0; i < total; i += 1) {
      doc.switchToPage(rango.start + i);

      // Se anula temporalmente el margen inferior para que escribir el pie
      // NO dispare un salto de pagina automatico.
      const margenInferiorOriginal = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      doc.fillColor(COLOR_ETIQUETA)
        .font('Helvetica')
        .fontSize(9)
        .text(
          `Página ${i + 1} de ${total}`,
          doc.page.margins.left,
          doc.page.height - 35,
          { align: 'center', width: this._anchoUtil(doc) }
        );

      doc.page.margins.bottom = margenInferiorOriginal;
    }
  }
}

module.exports = GeneradorPDF;
