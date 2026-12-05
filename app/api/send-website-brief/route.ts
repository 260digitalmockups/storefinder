import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import jsPDF from 'jspdf'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const company = formData.get('company') as string
    const audioFile = formData.get('audioFile') as File | null
    const brandGuidelinesFile = formData.get('brandGuidelinesFile') as File | null
    const isAudioOnly = formData.get('isAudioOnly') as string === 'true'

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    if (!process.env.OUTLOOK_EMAIL || !process.env.OUTLOOK_PASSWORD) {
      console.error('Missing credentials')
      return NextResponse.json(
        { error: 'Email credentials not configured' },
        { status: 500 }
      )
    }

    const transporter = nodemailer.createTransport({
      service: 'outlook',
      auth: {
        user: process.env.OUTLOOK_EMAIL,
        pass: process.env.OUTLOOK_PASSWORD,
      },
    })

    // Prepare attachments
    const attachments: any[] = []
    let adminAttachments: any[] = []

    if (isAudioOnly) {
      // Audio-only submission
      if (audioFile) {
        const audioBuffer = await audioFile.arrayBuffer()
        const audioAttachment = {
          filename: audioFile.name || 'brief-audio.mp3',
          content: Buffer.from(audioBuffer),
          contentType: audioFile.type || 'audio/mp3',
        }
        attachments.push(audioAttachment)
        adminAttachments.push(audioAttachment)
      }
    } else {
      // Full form submission - generate PDF
      const doc = new jsPDF()
      let yPosition = 10

      const addText = (text: string, fontSize: number = 10, bold: boolean = false) => {
        if (yPosition > 280) {
          doc.addPage()
          yPosition = 10
        }
        doc.setFontSize(fontSize)
        doc.setFont('', bold ? 'bold' : 'normal')
        const lines = doc.splitTextToSize(text, 190)
        doc.text(lines, 10, yPosition)
        yPosition += lines.length * (fontSize / 2.5) + 2
      }

      addText('Website Brief', 16, true)
      addText('')
      addText(`Submitted by: ${name}`, 10)
      addText(`Email: ${email}`, 10)
      if (company) addText(`Company: ${company}`, 10)
      addText(`Date: ${new Date().toLocaleDateString()}`, 10)
      addText('', 10)
      addText('─'.repeat(80), 10)
      addText('', 10)

      const addSection = (title: string, content: string | string[]) => {
        addText(title, 12, true)
        if (Array.isArray(content) && content.length > 0) {
          addText(content.join(', '), 10)
        } else if (typeof content === 'string' && content) {
          addText(content, 10)
        } else {
          addText('(Not provided)', 10)
        }
        addText('', 10)
      }

      // Add all form sections to PDF
      addSection('Project Type', JSON.parse(formData.get('projectType') as string || '[]'))
      addSection('Project Description', formData.get('projectDesc') as string)
      addSection('Target Audience', formData.get('audience') as string)
      addSection('Pages Needed', JSON.parse(formData.get('pages') as string || '[]'))
      addSection('Number of Pages', formData.get('pageCount') as string)
      addSection('Content Ready', formData.get('contentReady') as string)
      addSection('Sub-pages', formData.get('subPages') as string)
      addSection('Font Vibe', JSON.parse(formData.get('fontVibe') as string || '[]'))
      addSection('Copy Tone', JSON.parse(formData.get('copyTone') as string || '[]'))
      addSection('Taglines', formData.get('taglines') as string)
      addSection('Languages', formData.get('languages') as string)
      addSection('Functionality', JSON.parse(formData.get('functionality') as string || '[]'))
      addSection('Other Functionality', formData.get('functionalityOther') as string)
      addSection('Design Feeling', JSON.parse(formData.get('feeling') as string || '[]'))
      addSection('Competitor Sites', formData.get('competitors') as string)
      addSection('Reference Sites', formData.get('references') as string)
      addSection('Brand Colors', formData.get('brandColors') as string)
      addSection('Has Logo', formData.get('hasLogo') as string)
      addSection('Other Assets', formData.get('otherAssets') as string)
      addSection("Don't Want", formData.get('dontWant') as string)
      addSection('Copy Ready', formData.get('copyReady') as string)
      addSection('Site Should Never Say', formData.get('siteShouldNeverSay') as string)
      addSection('Brand Words', formData.get('brandWords') as string)
      addSection('Selected Plan', formData.get('plan') as string)

      const pdfBuffer = Buffer.from(doc.output('arraybuffer'))
      const pdfAttachment = {
        filename: 'website-brief.pdf',
        content: pdfBuffer,
        contentType: 'application/pdf',
      }
      attachments.push(pdfAttachment)
      adminAttachments.push(pdfAttachment)

      if (audioFile) {
        const audioBuffer = await audioFile.arrayBuffer()
        const audioAttachment = {
          filename: audioFile.name || 'brief-audio.mp3',
          content: Buffer.from(audioBuffer),
          contentType: audioFile.type || 'audio/mp3',
        }
        attachments.push(audioAttachment)
        adminAttachments.push(audioAttachment)
      }
    }

    // Add brand guidelines file if provided
    if (brandGuidelinesFile) {
      const guidelinesBuffer = await brandGuidelinesFile.arrayBuffer()
      const guidelinesAttachment = {
        filename: brandGuidelinesFile.name,
        content: Buffer.from(guidelinesBuffer),
        contentType: brandGuidelinesFile.type,
      }
      attachments.push(guidelinesAttachment)
      adminAttachments.push(guidelinesAttachment)
    }

    // Send to admin
    const adminHtmlContent = `
      <h2>New Website Brief Submitted</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      ${company ? `<p><strong>Company:</strong> ${company}</p>` : ''}
      <hr>
      <p>${isAudioOnly ? 'Audio brief submitted.' : 'See attached PDF for full details' + (audioFile ? ' and audio recording' : '.')}</p>
    `

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.OUTLOOK_EMAIL || 'admin@yourdomain.com'
    const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Your Brand'
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'

    await transporter.sendMail({
      from: process.env.OUTLOOK_EMAIL,
      to: adminEmail,
      subject: `New Website Brief from ${name}`,
      html: adminHtmlContent,
      attachments: adminAttachments,
    })

    // Send confirmation to user with attachments
    const userHtmlContent = `
      <h2>Thank You for Your Website Brief!</h2>
      <p>Hi ${name},</p>
      <p>We've received your website brief and will review it carefully.</p>
      <p>Our team will get back to you within 24 hours to confirm your project and schedule your kickoff.</p>
      <hr>
      <p><strong>In the meantime:</strong></p>
      <ul>
        <li>Check out our work at <a href="${siteUrl}">${siteName}</a></li>
        <li>Have questions? Reply to this email or chat with us live on our website.</li>
      </ul>
      <p>Looking forward to working together!</p>
      <p>Best,<br>The ${siteName} Team</p>
    `

    await transporter.sendMail({
      from: process.env.OUTLOOK_EMAIL,
      to: email,
      subject: `Website Brief Submitted - ${siteName}`,
      html: userHtmlContent,
      attachments: attachments,
    })

    console.log('Website brief emails sent successfully:', { from: name, to: email, isAudioOnly, hasAudio: !!audioFile })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Website brief email error:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send brief' },
      { status: 500 }
    )
  }
}
