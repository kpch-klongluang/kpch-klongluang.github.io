/* ==================== print-editor.js (Word Free Editor + Image Controls + Digit Mode + Admin Templates) ==================== */
(function () {
  const STORAGE_KEY_LAYOUT = 'kpch_locked_print_layout_v2';

  const PRINT_LAYOUT_DEFAULT = {
    marginTop: 1.5,
    marginRight: 1.5,
    marginBottom: 1.5,
    marginLeft: 2.0,
    fontSize: 16,
    lineHeight: 1.35,
    indentMm: 25,
    indentSize: 2.5,
    paraSpacing: 6,
    garudaSize: 1.5,
    tablePad: 4,
    sigGapPt: 24,
    sigOffsetPct: 38,
    headerGapPt: 8,
    letterSpacingPx: 0,
    compressClosing: false,
    digitMode: 'arabic',
    fontFamily: "'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif",
    updatedAt: '',
    updatedBy: ''
  };

  window.FORM_TEMPLATE_DEFS = [
    {
      key: 'memo_56',
      title: 'บันทึกข้อความ ขออนุมัติโครงการ (กพช. 3)',
      desc: 'หน้าแรกของชุดเอกสาร 56 ที่มีตราครุฑ ส่วนราชการ เรียน ผู้อำนวยการ',
      tags: ['{{GARUDA_IMG}}', '{{SCHOOL_NAME}}', '{{SCHOOL_PHONE}}', '{{DOC_NO}}', '{{DOC_DATE}}', '{{STUDENT_COUNT}}', '{{PROJECT_NAME}}', '{{START_DATE}}', '{{END_DATE}}', '{{LOCATION}}', '{{ADVISOR_NAME}}', '{{ADVISOR_POS}}', '{{DIRECTOR_NAME}}']
    },
    {
      key: 'kpch_3',
      title: 'แบบเสนอโครงการ (กพช. 3)',
      desc: 'แบบเสนอโครงการ 12 ข้อ รายชื่อผู้เข้าร่วม ความเห็นครู คณะกรรมการ และอนุมัติ',
      tags: ['{{SCHOOL_NAME}}', '{{PROJECT_NAME}}', '{{RATIONALE}}', '{{OBJECTIVES}}', '{{TARGET}}', '{{STEPS}}', '{{LOCATION}}', '{{START_DATE}}', '{{END_DATE}}', '{{BUDGET}}', '{{MATERIAL}}', '{{LABOR}}', '{{EXPECTED}}', '{{SINGLE_STUDENT_LINE}}', '{{GROUP_STUDENT_LINE}}', '{{STUDENT_ROWS_TABLE}}', '{{ADVISOR_NAME}}', '{{LEADER_NAME}}', '{{TEACHER_OPINION}}', '{{HOURS}}', '{{COMM_1}}', '{{COMM_2}}', '{{COMM_3}}', '{{REGISTRAR_NAME}}', '{{DIRECTOR_NAME}}']
    },
    {
      key: 'kpch_12',
      title: 'แบบลงทะเบียนและประเมินตนเอง (กพช. 1-2)',
      desc: 'แบบ กพช. 1 (รายบุคคล) และ กพช. 2 (ตารางประเมินตนเอง 10 ข้อ)',
      tags: ['{{SCHOOL_NAME}}', '{{TERM_NO}}', '{{TERM_YEAR}}', '{{FIRST_NAME}}', '{{LAST_NAME}}', '{{STUDENT_NAME}}', '{{STUDENT_ID}}', '{{LEVEL}}', '{{GROUP_NAME}}', '{{TEACHER_NAME}}', '{{REGISTRAR_NAME}}', '{{EVAL_ROWS}}', '{{PASS_BOX}}', '{{REJECT_BOX}}', '{{TEACHER_COMMENT}}']
    },
    {
      key: 'kpch_4',
      title: 'แบบรายงานผลสำเร็จของโครงการ (กพช. 4)',
      desc: 'แบบรายงานผลสำเร็จ ข้อ 1-5 ของนักศึกษาและคำรับรองที่ปรึกษา',
      tags: ['{{PROJECT_NAME}}', '{{START_DATE}}', '{{END_DATE}}', '{{LOCATION}}', '{{IS_GROUP_TEXT}}', '{{STUDENT_NAME}}', '{{STUDENT_ID}}', '{{LEVEL}}', '{{GROUP_NAME}}', '{{TERM_TEXT}}', '{{GROUP_TABLE}}', '{{K4_PLAN}}', '{{K4_DETAIL}}', '{{K4_LEARNING}}', '{{K4_PROBLEM}}', '{{K4_APPLY}}', '{{LEADER_NAME}}', '{{TEACHER_NAME}}']
    },
    {
      key: 'memo_46',
      title: 'บันทึกข้อความ รายงานผลสำเร็จ (กพช. 4-6)',
      desc: 'หน้าแรกของชุดเอกสาร 57 สำหรับรายงานผลและขออนุมัติชั่วโมง',
      tags: ['{{GARUDA_IMG}}', '{{SCHOOL_NAME}}', '{{SCHOOL_PHONE}}', '{{DOC_NO}}', '{{DOC_DATE}}', '{{STUDENT_COUNT}}', '{{PROJECT_NAME}}', '{{START_DATE}}', '{{END_DATE}}', '{{LOCATION}}', '{{HOURS}}', '{{PASS_COUNT}}', '{{FAIL_COUNT}}', '{{TEACHER_NAME}}', '{{TEACHER_POS}}', '{{DIRECTOR_NAME}}']
    },
    {
      key: 'kpch_5',
      title: 'แบบประเมินผลการปฏิบัติโครงการ (กพช. 5)',
      desc: 'แบบประเมินโครงการ 2 หน้า ตารางคะแนน 100 คะแนน และผลอนุมัติผู้บริหาร',
      tags: ['{{PROJECT_NAME}}', '{{LEADER_NAME}}', '{{START_SHORT_DATE}}', '{{END_SHORT_DATE}}', '{{LOCATION}}', '{{COMM_1}}', '{{COMM_2}}', '{{COMM_3}}', '{{DIRECTOR_NAME}}', '{{SCHOOL_NAME}}']
    },
    {
      key: 'kpch_6',
      title: 'ใบแจ้งผลกิจกรรมพัฒนาคุณภาพชีวิต (กพช. 6)',
      desc: 'ใบแจ้งผลการผ่านกิจกรรมและชั่วโมง สำหรับงานทะเบียน',
      tags: ['{{SCHOOL_NAME}}', '{{STUDENT_ID}}', '{{STUDENT_NAME}}', '{{LEVEL}}', '{{GROUP_NAME}}', '{{TEACHER_NAME}}', '{{ACTIVITY_NAME}}', '{{HOURS}}', '{{FILLER_NAME}}', '{{CHECKER_NAME}}', '{{REGISTRAR_NAME}}']
    }
  ];

  window.getDefaultFormTemplateHtml = function (formKey) {
    if (formKey === 'memo_56') {
      return `
      <div class="memo-page">
        <div class="memo-header">{{GARUDA_IMG}}<div class="memo-title">บันทึกข้อความ</div></div>
        <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; {{SCHOOL_NAME}} &nbsp; <b>โทร.</b> {{SCHOOL_PHONE}}</div>
        <div class="memo-field" style="display:flex; justify-content:space-between;"><span><b>ที่</b> &nbsp; {{DOC_NO}}</span><span><b>วันที่</b> &nbsp; {{DOC_DATE}} &nbsp;&nbsp;&nbsp;&nbsp;</span></div>
        <div class="memo-field"><b>เรื่อง</b> &nbsp; ขออนุมัติโครงการกิจกรรมพัฒนาคุณภาพชีวิต</div>
        <div class="memo-divider"></div>
        <div class="memo-field" style="margin-bottom:10px;"><b>เรียน</b> &nbsp; ผู้อำนวยการ{{SCHOOL_NAME}}</div>
        <div class="memo-indent">ด้วยนักศึกษา {{SCHOOL_NAME}} ระดับประถมศึกษา มัธยมศึกษาตอนต้น และมัธยมศึกษาตอนปลาย จำนวน {{STUDENT_COUNT}} คน ได้เสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต โครงการ/กิจกรรม {{PROJECT_NAME}} ระหว่างวันที่ {{START_DATE}} ถึงวันที่ {{END_DATE}} สถานที่ปฏิบัติกิจกรรม ณ {{LOCATION}}</div>
        <div class="memo-indent">ในการนี้ ข้าพเจ้า ได้ดำเนินการตรวจสอบแบบเสนอโครงการแล้ว ปรากฏว่ามีความครบถ้วน ถูกต้อง และเหมาะสมที่จะปฏิบัติได้</div>
        <div class="memo-indent">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ</div>
        <div class="sig-center" style="margin-left:38%; margin-top:24px;">ลงชื่อ..................................................<br>({{ADVISOR_NAME}})<br>ตำแหน่ง &nbsp;&nbsp; {{ADVISOR_POS}}</div>
        <div style="margin-left:32%; margin-top:24px; line-height:1.6;">&#9744; อนุมัติ<br>&#9744; มอบคณะกรรมการตรวจสอบและประเมินค่าหน่วยกิจกรรม</div>
        <div class="sig-center" style="margin-left:38%; margin-top:34px;">({{DIRECTOR_NAME}})<br>ผู้อำนวยการ{{SCHOOL_NAME}}</div>
      </div>`;
    }
    if (formKey === 'kpch_3') {
      return `
      <div style="line-height:1.28; font-size:14.5pt; color:#000000;">
        <div class="kpch-box-tag">กพช. 3</div>
        <div class="doc-title-center" style="font-size:17pt !important;">แบบเสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต (สำหรับผู้เรียน)</div>
        <div style="margin-top:4px;"><b>ส่วนที่ 1 สำหรับผู้เรียน</b> &nbsp;|&nbsp; เสนอต่อสถานศึกษา <b>{{SCHOOL_NAME}}</b></div>
        <div><b>1. ชื่อโครงการ</b> &nbsp; {{PROJECT_NAME}}</div>
        <div><b>2. หลักการและเหตุผล</b><div class="doc-section-indent">{{RATIONALE}}</div></div>
        <div><b>3. วัตถุประสงค์</b><div class="doc-section-indent">{{OBJECTIVES}}</div></div>
        <div><b>4. เป้าหมาย</b><div class="doc-section-indent">{{TARGET}}</div></div>
        <div><b>5. ขั้นตอน/แผนการปฏิบัติโครงการ</b><div class="doc-section-indent">{{STEPS}}</div></div>
        <div><b>6. สถานที่ดำเนินการ</b> &nbsp; {{LOCATION}}</div>
        <div><b>7. ระยะเวลาการดำเนินโครงการ</b> &nbsp; ระหว่างวันที่ {{START_DATE}} ถึงวันที่ {{END_DATE}}</div>
        <div><b>8. ปัจจัยในการดำเนินโครงการ</b> &nbsp; 8.1 เงิน {{BUDGET}} &nbsp; 8.2 วัสดุ {{MATERIAL}} &nbsp; 8.3 แรงงาน {{LABOR}}</div>
        <div style="margin-bottom:4px;"><b>9. ผลที่คาดว่าจะได้รับ</b><div class="doc-section-indent">{{EXPECTED}}</div></div>
        <div><b>10. ผู้รับผิดชอบโครงการ</b> {{SINGLE_STUDENT_LINE}} (กรณีเสนอเป็นรายบุคคล)</div>
        <div><b>11. ผู้รับผิดชอบโครงการ</b> {{GROUP_STUDENT_LINE}} (กรณีเสนอเป็นกลุ่ม)</div>
        <div style="text-align:center; font-weight:bold; margin-top:4px;">รายชื่อผู้เข้าร่วมทำ{{PROJECT_NAME}}</div>
        {{STUDENT_ROWS_TABLE}}
        <div style="margin-top:6px;"><b>12. ที่ปรึกษาโครงการ</b> &nbsp;&nbsp; 1. {{ADVISOR_NAME}}</div>
        <div class="sig-center" style="margin-left:38%; margin-top:10px;"><div>ลงชื่อ..................................................ผู้เสนอ/ประธานโครงการ</div><div>({{LEADER_NAME}})</div></div>
        <div style="font-size:13.5pt !important; margin-top:4px;"><b>หมายเหตุ</b> ผู้เสนอ/ประธานโครงการ คัดเลือกจากนักศึกษาที่เข้าร่วมโครงการ หากทำโครงการคนเดียว ก็ถือว่าเป็นผู้เสนอและประธาน ด้วย</div>
        <div style="margin-top:6px;"><b>ส่วนที่ 2 สำหรับสถานศึกษา</b> &nbsp; ความเห็นครูผู้รับผิดชอบกลุ่มนักศึกษาที่จัดทำกิจกรรม กพช.<div class="doc-section-indent">{{TEACHER_OPINION}}</div></div>
        <div class="sig-center" style="margin-left:35%; margin-top:10px;">ลงชื่อ..................................................ครูผู้รับผิดชอบกลุ่มนักศึกษาที่ทำกิจกรรม กพช.<br>({{ADVISOR_NAME}})</div>
        <div class="page-break-before" style="page-break-inside:avoid;">
          <div><b>ความเห็นชอบของคณะกรรมการพิจารณาและประเมินผลการปฏิบัติโครงการ กพช.</b></div>
          <div style="margin-left:1.5cm; margin-top:4px;">&#9744; เห็นควรดำเนินการได้ โดยประมาณค่าหน่วยกิจกรรมโครงการนี้ จำนวน ......<b>{{HOURS}}</b>...... ชั่วโมง<br>&#9744; ควรปรับปรุงแก้ไข<br>1. ..............................................................................................................<br>2. ..............................................................................................................<br>3. ..............................................................................................................</div>
          <div class="sig-center" style="margin-top:16px;">
            ลงชื่อ.................................................. ประธานคณะกรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการ<br>({{COMM_1}})<br><br>
            ลงชื่อ.................................................. กรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการ<br>({{COMM_2}})<br><br>
            ลงชื่อ.................................................. กรรมการการพิจารณาและประเมินผลการปฏิบัติโครงการและเลขานุการ<br>({{COMM_3}})
          </div>
          <div class="sig-row-2" style="margin-top:24px;">
            <div class="sig-col" style="text-align:left;"><b>เสนอหัวหน้าสถานศึกษา</b><br>........................................................................<br>........................................................................<br><br><div style="text-align:center;">ลงชื่อ..........................................นายทะเบียน<br>({{REGISTRAR_NAME}})</div></div>
            <div class="sig-col" style="text-align:left;"><b>ความเห็นของหัวหน้าสถานศึกษา</b><br>........................................................................<br>........................................................................<br><br><div style="text-align:center;">ลงชื่อ..........................................<br>({{DIRECTOR_NAME}})<br>ผู้อำนวยการ {{SCHOOL_NAME}}<br>วันที่............เดือน....................พ.ศ. .........</div></div>
          </div>
        </div>
      </div>`;
    }
    if (formKey === 'kpch_12') {
      return `
      <div class="memo-page" style="padding:10px 16px; line-height:1.85; color:#000000;">
        <div style="text-align:right; font-weight:bold; margin-bottom:12px;">กพช. 1</div>
        <div style="text-align:center; font-weight:bold; font-size:18pt; margin-bottom:12px;">แบบลงทะเบียนกิจกรรมพัฒนาคุณภาพชีวิต (รายบุคคล)</div>
        <div style="text-align:center; margin-bottom:8px;"><b>สถานศึกษา</b> &nbsp; {{SCHOOL_NAME}}</div>
        <div style="text-align:center; margin-bottom:26px;"><b>ภาคเรียนที่</b> &nbsp; {{TERM_NO}} / {{TERM_YEAR}}</div>
        <div style="margin-bottom:14px;">ชื่อ &nbsp; {{FIRST_NAME}} &nbsp;&nbsp; สกุล &nbsp; {{LAST_NAME}} &nbsp;&nbsp; รหัสประจำตัวนักศึกษา &nbsp; {{STUDENT_ID}}</div>
        <div style="margin-bottom:14px;">ระดับ &nbsp; {{LEVEL}} &nbsp;&nbsp; กลุ่ม/กศน.ตำบล &nbsp; {{GROUP_NAME}}</div>
        <div style="margin-bottom:32px;">ครูรับผิดชอบ &nbsp; {{TEACHER_NAME}}</div>
        <div style="text-align:center; margin-bottom:52px;"><div>ลงชื่อ..................................................นักศึกษา</div><div>( {{STUDENT_NAME}} )</div><div>........./................../..............</div></div>
        <div style="display:flex; justify-content:space-between; text-align:center;"><div style="width:48%;">ลงชื่อ....................................ผู้รับลงทะเบียน<br>( {{TEACHER_NAME}} )<br>........./................../..............</div><div style="width:48%;">ลงชื่อ....................................นายทะเบียน<br>( {{REGISTRAR_NAME}} )<br>........./................../..............</div></div>
      </div>
      <div class="memo-page" style="padding:4px 8px; line-height:1.38; color:#000000;">
        <div style="text-align:right; font-weight:bold; font-size:15pt;">กพช. 2</div>
        <div style="text-align:center; font-weight:bold; font-size:17pt; margin-bottom:6px;">แบบประเมินตนเองกิจกรรมพัฒนาคุณภาพชีวิต</div>
        <div style="font-weight:bold; font-size:15pt; margin-bottom:4px;">ส่วนที่ 1 สำหรับผู้เรียน</div>
        <div style="font-size:14.5pt; margin-bottom:10px;"><div>ชื่อสถานศึกษา: {{SCHOOL_NAME}}</div><div>ชื่อ-สกุล: {{STUDENT_NAME}} &nbsp;&nbsp; รหัสประจำตัวนักศึกษา: {{STUDENT_ID}}</div><div>ระดับการศึกษา: {{LEVEL}} &nbsp;&nbsp; ศูนย์การเรียน: {{GROUP_NAME}}</div><div>ครูผู้รับผิดชอบ: {{TEACHER_NAME}}</div></div>
        <table class="batch-table" style="font-size:13.5pt !important;"><thead><tr><th rowspan="2" style="width:5%;">ที่</th><th rowspan="2" style="width:57%;">รายการ</th><th colspan="3" style="width:26%;">ระดับความรู้ความเข้าใจ</th><th rowspan="2" style="width:12%;">หมายเหตุ</th></tr><tr><th>มาก</th><th>ปานกลาง</th><th>น้อย</th></tr></thead><tbody>{{EVAL_ROWS}}</tbody></table>
        <div style="text-align:center; margin:14px 0; font-size:15pt;"><div>ลงชื่อ..................................................ผู้เรียน</div><div>( {{STUDENT_NAME}} )</div></div>
        <div style="font-size:15pt; margin-bottom:10px;"><b>ส่วนที่ 2 สำหรับสถานศึกษา</b> &nbsp; [{{PASS_BOX}}] ผ่าน &nbsp;&nbsp; [{{REJECT_BOX}}] เพิ่มเติมในเรื่อง: {{TEACHER_COMMENT}}</div>
        <div style="text-align:center; font-size:15pt;">ลงชื่อ..................................................ครูผู้รับผิดชอบ<br>( {{TEACHER_NAME}} )</div>
      </div>`;
    }
    if (formKey === 'kpch_4') {
      return `
      <div class="memo-page" style="color:#000000;">
        <div class="kpch-box-tag">กพช. 4</div>
        <div class="doc-title-center">แบบรายงานผลสำเร็จของโครงการกิจกรรมพัฒนาคุณภาพชีวิต<br>(สำหรับผู้เรียน)</div>
        <div style="margin-top:8px;"><b>1. ชื่อโครงการที่ปฏิบัติ</b> &nbsp; {{PROJECT_NAME}}</div>
        <div><b>2. ระยะเวลาที่ปฏิบัติโครงการ</b> ระหว่างวันที่ {{START_DATE}} ถึงวันที่ {{END_DATE}}<br>&nbsp;&nbsp;&nbsp;&nbsp;สถานที่ปฏิบัติกิจกรรม &nbsp; {{LOCATION}}</div>
        <div><b>3. ผู้ปฏิบัติโครงการ</b>
          <div class="doc-section-indent">3.1 กรณีรายบุคคล &nbsp; ชื่อ-สกุล {{STUDENT_NAME}} &nbsp; รหัสประจำตัว {{STUDENT_ID}}<br>ระดับ {{LEVEL}} &nbsp; กศน.ตำบล/กลุ่ม {{GROUP_NAME}} &nbsp; ภาคเรียนที่ {{TERM_TEXT}}<br>3.2 กรณีรายกลุ่ม ให้แนบรายชื่อ-สกุล พร้อมลายมือชื่อ รหัสประจำตัว</div>
        </div>
        {{GROUP_TABLE}}
        <div><b>4. ผลการปฏิบัติโครงการ ประกอบด้วย</b>
          <div class="doc-section-indent"><b>4.1 การคิด/การวางแผน</b><br>{{K4_PLAN}}<br><b>4.2 การดำเนินงาน/ขั้นตอนการดำเนินงาน</b><br>{{K4_DETAIL}}<br><b>4.3 การเรียนรู้และประสบการณ์ที่ได้รับ</b><br>{{K4_LEARNING}}<br><b>4.4 ปัญหาที่พบและการแก้ไข</b><br>{{K4_PROBLEM}}</div>
        </div>
        <div><b>5. การนำไปใช้ในการพัฒนาคุณภาพชีวิต</b><div class="doc-section-indent">{{K4_APPLY}}</div></div>
        <div class="sig-center" style="margin-left:38%;"><div>ลงชื่อ..................................................ผู้ดำเนินงาน/ประธานโครงการ</div><div>({{LEADER_NAME}})</div></div>
        <div style="page-break-inside:avoid; margin-top:18px;">
          <div><b>ขอรับรองว่า ได้ให้คำแนะนำ และให้คำปรึกษาตลอดระยะเวลาการดำเนินโครงการจริง</b></div>
          <div class="sig-center" style="margin-left:35%; margin-top:16px;">ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>({{TEACHER_NAME}})<br><br>ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>(..................................................)<br><br>ลงชื่อ..................................................ที่ปรึกษาโครงการ<br>(..................................................)</div>
        </div>
      </div>`;
    }
    if (formKey === 'memo_46') {
      return `
      <div class="memo-page" style="color:#000000;">
        <div class="memo-header">{{GARUDA_IMG}}<div class="memo-title">บันทึกข้อความ</div></div>
        <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; {{SCHOOL_NAME}} &nbsp;&nbsp;&nbsp; <b>โทร.</b> {{SCHOOL_PHONE}}</div>
        <div class="memo-field" style="display:flex; justify-content:space-between;"><span><b>ที่</b> &nbsp; {{DOC_NO}}</span><span><b>วันที่</b> &nbsp; {{DOC_DATE}} &nbsp;&nbsp;&nbsp;&nbsp;</span></div>
        <div class="memo-field"><b>เรื่อง</b> &nbsp; รายงานผลสำเร็จโครงการกิจกรรมพัฒนาคุณภาพชีวิตและขออนุมัติชั่วโมงกิจกรรม</div>
        <div class="memo-divider"></div>
        <div class="memo-field" style="margin-bottom:8px;"><b>เรียน</b> &nbsp; ผู้อำนวยการ{{SCHOOL_NAME}}</div>
        <div class="memo-indent">ตามที่นักศึกษา {{SCHOOL_NAME}} ระดับประถมศึกษา มัธยมศึกษาตอนต้น และมัธยมศึกษาตอนปลาย จำนวน {{STUDENT_COUNT}} คน ได้เสนอโครงการกิจกรรมพัฒนาคุณภาพชีวิต โครงการ/กิจกรรม {{PROJECT_NAME}} ระหว่างวันที่ {{START_DATE}} ถึงวันที่ {{END_DATE}} สถานที่ปฏิบัติกิจกรรม {{LOCATION}} โดยได้รับอนุมัติชั่วโมงกิจกรรม จำนวน {{HOURS}} ชั่วโมง นั้น</div>
        <div class="memo-indent">ในการนี้ การปฏิบัติกิจกรรมตามโครงการได้เสร็จสิ้นเรียบร้อยแล้ว มีนักศึกษาเข้าร่วมโครงการและปฏิบัติกิจกรรมดังกล่าวโดยผ่านกิจกรรมจำนวน {{PASS_COUNT}} คน และไม่ผ่านกิจกรรมจำนวน {{FAIL_COUNT}} คน และข้าพเจ้าได้ตรวจสอบเอกสารแล้ว มีความครบถ้วนถูกต้อง ทั้งนี้ได้แนบภาพถ่ายและใบลงชื่อมาด้วยแล้ว</div>
        <div class="memo-indent">จึงเรียนมาเพื่อโปรดทราบ และอนุมัติชั่วโมงกิจกรรม</div>
        <div class="sig-center" style="margin-left:38%;">ลงชื่อ..................................................<br>({{TEACHER_NAME}})<br>ตำแหน่ง {{TEACHER_POS}}</div>
        <div style="margin-left:35%; margin-top:14px; line-height:1.4;">&#9744; ทราบ<br>&#9744; อนุมัติ<br>&#9744; มอบงานทะเบียนบันทึกผลลงในระบบกิจกรรมพัฒนาคุณภาพชีวิต (กพช.)</div>
        <div class="sig-center" style="margin-left:38%; margin-top:24px;">({{DIRECTOR_NAME}})<br>ผู้อำนวยการ{{SCHOOL_NAME}}</div>
        <div style="margin-top:20px;"><b>สำหรับงานทะเบียน</b><br>&nbsp;&nbsp;&nbsp;&nbsp;บันทึกผลลงในระบบเมื่อวันที่........เดือน............พ.ศ. ............<br><br><div style="margin-left:18%;">(..................................................)<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;เจ้าหน้าที่งานทะเบียน</div></div>
      </div>`;
    }
    if (formKey === 'kpch_5') {
      return `
      <div class="memo-page" style="font-size:14.5pt; line-height:1.35; color:#000000;">
        <div style="text-align:right; font-size:14.5pt; margin-bottom:2px;">กพช. 5</div>
        <div style="text-align:center; font-weight:bold; font-size:16.5pt; margin-bottom:10px;">แบบประเมินผลการปฏิบัติโครงการกิจกรรมพัฒนาคุณภาพชีวิต</div>
        <div style="margin-bottom:4px;">ชื่อโครงการที่ประเมิน: {{PROJECT_NAME}}</div>
        <div style="margin-bottom:4px;">ชื่อประธานโครงการ: {{LEADER_NAME}}</div>
        <div style="margin-bottom:4px;">ระยะเวลาที่เริ่มปฏิบัติตามโครงการ: {{START_SHORT_DATE}} &nbsp;&nbsp; วันสิ้นสุดโครงการ: {{END_SHORT_DATE}}</div>
        <div style="margin-bottom:10px;">สถานที่ปฏิบัติโครงการ: {{LOCATION}}</div>
        <div style="font-weight:bold; margin-bottom:4px;">บันทึกความก้าวหน้าโครงการ</div>
        <div>ระยะที่ 1 ก่อนดำเนินโครงการ เมื่อวันที่........เดือน............พ.ศ......... [ ] ผ่าน [ ] ปรับปรุง เหตุผล.............................................</div>
        <div>ระยะที่ 2 ระหว่างดำเนินโครงการ เมื่อวันที่........เดือน............พ.ศ......... [ ] ผ่าน [ ] ปรับปรุง เหตุผล.............................................</div>
        <div>ระยะที่ 3 เสร็จสิ้นโครงการ เมื่อวันที่........เดือน............พ.ศ......... [ ] ผ่าน [ ] ปรับปรุง เหตุผล.............................................</div>
        <div style="font-weight:bold; margin-top:10px; margin-bottom:6px;">สรุปรายละเอียดการประเมินผลโครงการ</div>
        <table class="batch-table" style="font-size:13.5pt !important; margin-top:0;"><thead><tr><th rowspan="2" style="width:6%;">ที่</th><th rowspan="2" style="width:52%;">รายการ</th><th colspan="2" style="width:22%;">คะแนน</th><th rowspan="2" style="width:20%;">หมายเหตุ</th></tr><tr><th>เต็ม</th><th>ได้</th></tr></thead>
        <tbody><tr><td style="text-align:center;">1</td><td>ประโยชน์ที่ผู้เรียน/ครอบครัว/ชุมชนได้รับ</td><td style="text-align:center;">20</td><td></td><td></td></tr><tr><td style="text-align:center;">2</td><td>การใช้กระบวนการกลุ่ม</td><td style="text-align:center;">20</td><td></td><td></td></tr><tr><td style="text-align:center;">3</td><td>ความยากง่ายในการดำเนินงาน</td><td style="text-align:center;">20</td><td></td><td></td></tr><tr><td style="text-align:center;">4</td><td>การมีส่วนร่วมของตนเอง/ครอบครัว/ชุมชน</td><td style="text-align:center;">10</td><td></td><td></td></tr><tr><td style="text-align:center;">5</td><td>ความเหมาะสมในการใช้เวลาปฏิบัติงาน</td><td style="text-align:center;">10</td><td></td><td></td></tr><tr><td style="text-align:center;">6</td><td>ปัจจัยที่เอื้อต่อความสำเร็จ</td><td style="text-align:center;">10</td><td></td><td></td></tr><tr><td style="text-align:center;">7</td><td>ความคิดริเริ่มสร้างสรรค์</td><td style="text-align:center;">10</td><td></td><td></td></tr><tr><td colspan="2" style="text-align:center; font-weight:bold;">รวม</td><td style="text-align:center;">100</td><td></td><td></td></tr></tbody></table>
      </div>
      <div class="memo-page" style="font-size:15pt; line-height:1.5; color:#000000;">
        <div style="text-align:center; margin-bottom:10px;">- 2 -</div>
        <div style="font-weight:bold; margin-bottom:8px;">ความเห็นของคณะกรรมการ</div>
        <div>........................................................................................................................................</div>
        <div>........................................................................................................................................</div>
        <div style="text-align:center; margin:18px 0;">ประเมินผลเมื่อวันที่........เดือน............พ.ศ.........</div>
        <div style="margin-left:20%; margin-bottom:16px;">ลงชื่อ.................................... ({{COMM_1}}) ประธานคณะกรรมการ</div>
        <div style="margin-left:20%; margin-bottom:16px;">ลงชื่อ.................................... ({{COMM_2}}) คณะกรรมการ</div>
        <div style="margin-left:20%; margin-bottom:24px;">ลงชื่อ.................................... ({{COMM_3}}) คณะกรรมการและเลขานุการ</div>
        <div style="font-weight:bold; margin-bottom:4px;">ผลการพิจารณาอนุมัติของผู้บริหารสถานศึกษา</div>
        <div>- อนุมัติ จำนวน .............. ชั่วโมง.</div>
        <div style="text-align:center; margin-top:24px;">ลงชื่อ.................................... ผู้อนุมัติ<br>({{DIRECTOR_NAME}})<br>ผู้อำนวยการ {{SCHOOL_NAME}}<br>อนุมัติผลเมื่อวันที่........เดือน............พ.ศ.........</div>
      </div>`;
    }
    if (formKey === 'kpch_6') {
      return `
      <div class="memo-page" style="color:#000000;">
        <div class="kpch-box-tag">กพช. 6</div>
        <div class="doc-title-center">ใบแจ้งผลกิจกรรมพัฒนาคุณภาพชีวิต<br>(สำหรับสถานศึกษา)</div>
        <div style="margin-top:14px; line-height:1.6;">ชื่อสถานศึกษา &nbsp; <b>{{SCHOOL_NAME}}</b><br>รหัสประจำตัวนักศึกษา &nbsp; <b>{{STUDENT_ID}}</b> &nbsp;&nbsp; ชื่อ-สกุล &nbsp; <b>{{STUDENT_NAME}}</b><br>ระดับการศึกษา &nbsp; <b>{{LEVEL}}</b> &nbsp;&nbsp; ศูนย์การเรียนรู้ระดับตำบล &nbsp; <b>{{GROUP_NAME}}</b><br>ครูผู้รับผิดชอบ &nbsp; <b>{{TEACHER_NAME}}</b></div>
        <table class="doc-table" style="margin-top:12px;"><thead><tr><th>โครงการ/กิจกรรม</th><th style="width:90px;">ผ่าน</th><th style="width:120px;">จำนวนชั่วโมง</th></tr></thead>
        <tbody><tr><td>1. {{ACTIVITY_NAME}}</td><td style="text-align:center;">&#10004;</td><td style="text-align:center;">{{HOURS}}</td></tr><tr><td>2. ............................................................................</td><td></td><td></td></tr><tr><td>3. ............................................................................</td><td></td><td></td></tr><tr><td>4. ............................................................................</td><td></td><td></td></tr><tr><td>5. ............................................................................</td><td></td><td></td></tr><tr><td>6. ............................................................................</td><td></td><td></td></tr><tr><td style="text-align:center; font-weight:bold;">รวม</td><td></td><td style="text-align:center; font-weight:bold;">{{HOURS}}</td></tr></tbody></table>
        <div style="margin-top:16px;">อนุมัติการผ่านกิจกรรม เมื่อวันที่............เดือน..................พ.ศ. ............</div>
        <div class="sig-row-2" style="margin-top:28px;"><div class="sig-col">ลงชื่อ..........................................ผู้กรอก<br>({{FILLER_NAME}})<br>ตำแหน่ง..........................................</div><div class="sig-col">ลงชื่อ..........................................ผู้ทาน<br>({{CHECKER_NAME}})<br>ตำแหน่ง..........................................</div></div>
        <div class="sig-center" style="margin-top:26px;">ลงชื่อ..........................................นายทะเบียน<br>({{REGISTRAR_NAME}})</div>
      </div>`;
    }
    return '';
  };

  let lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let activePrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let currentOriginalHtml = '';
  let currentPreviewTitle = 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์';
  let currentDocFilename = 'kpch-document';
  let currentOnPrintCallback = null;
  let currentTemplateFormKey = '';
  let isFreeWordUnlocked = true;
  let lastSavedRange = null;
  let lastActiveBlock = null;
  let lastSelectedImg = null;

  window.__isPrintingFromPreview = false;
  window.getActivePrintLayout = () => ({ ...activePrintLayout });

  // ==================== Thai / Arabic Digit Conversion Engine ====================
  const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';
  function toArabicDigits(str) {
    return String(str || '').replace(/[๐-๙]/g, ch => String(THAI_DIGITS.indexOf(ch)));
  }
  function toThaiDigits(str) {
    return String(str || '').replace(/\d/g, d => THAI_DIGITS[Number(d)]);
  }
  function convertTextByMode(str, mode) {
    const parts = String(str || '').split(/(\{\{[A-Z0-9_]+\}\})/g);
    return parts.map(part => {
      if (/^\{\{[A-Z0-9_]+\}\}$/.test(part)) return part;
      const arab = toArabicDigits(part);
      if (mode === 'arabic') return arab;
      if (mode === 'thai') return toThaiDigits(arab);
      if (mode === 'thai_keep_id') {
        return arab.split(/(6\d{9})/g).map(chunk => (/^6\d{9}$/.test(chunk) ? chunk : toThaiDigits(chunk))).join('');
      }
      return arab;
    }).join('');
  }

  function applyDigitModeToElement(rootEl, mode) {
    if (!rootEl) return;
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      const pTag = n.parentNode ? n.parentNode.tagName : '';
      if (!/^(STYLE|SCRIPT|TEXTAREA|INPUT)$/.test(pTag)) nodes.push(n);
    }
    nodes.forEach(node => {
      const nextVal = convertTextByMode(node.nodeValue, mode || 'arabic');
      if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
    });
  }

  function convertHtmlStringDigits(htmlStr, mode) {
    if (!htmlStr || !mode || mode === 'arabic') return htmlStr;
    const tmp = document.createElement('div');
    tmp.innerHTML = htmlStr;
    applyDigitModeToElement(tmp, mode);
    return tmp.innerHTML;
  }

  function injectDigitControls() {
    const layoutRow = document.querySelector('#ppLayoutPanel .row');
    if (layoutRow && !document.getElementById('pp_digit_mode')) {
      const col = document.createElement('div');
      col.className = 'col-12';
      col.innerHTML = `
        <div class="pp-param-box">
          <label for="pp_digit_mode">รูปแบบตัวเลขในเอกสาร (ทั้งฉบับ)</label>
          <select id="pp_digit_mode" class="form-select form-select-sm" onchange="onDigitModeChanged()">
            <option value="arabic">เลขอาราบิกทั้งหมด (0-9)</option>
            <option value="thai">เลขไทยทั้งหมด (๐-๙)</option>
            <option value="thai_keep_id">เลขไทย (ยกเว้นรหัส นศ. เป็นอาราบิก)</option>
          </select>
        </div>`;
      layoutRow.appendChild(col);
    }

    const lsBadge = document.getElementById('ppLetterSpacingBadge');
    if (lsBadge && lsBadge.parentNode && lsBadge.parentNode.parentNode && !document.getElementById('ppBtnSelThaiDigits')) {
      const wrap = document.createElement('div');
      wrap.className = 'd-flex flex-wrap gap-1 mt-1';
      wrap.innerHTML = `
        <button type="button" id="ppBtnSelThaiDigits" class="btn btn-outline-dark btn-sm flex-fill" onmousedown="event.preventDefault()" onclick="convertSelectionDigits('thai')">จุดนี้เป็นเลขไทย (๐-๙)</button>
        <button type="button" class="btn btn-outline-secondary btn-sm flex-fill" onmousedown="event.preventDefault()" onclick="convertSelectionDigits('arabic')">จุดนี้เป็นอาราบิก (0-9)</button>`;
      lsBadge.parentNode.parentNode.appendChild(wrap);
    }
  }

  window.onDigitModeChanged = function () {
    const sel = document.getElementById('pp_digit_mode');
    const mode = sel ? sel.value : 'arabic';
    activePrintLayout.digitMode = mode;
    const editable = document.getElementById('printPreviewEditable');
    if (editable) applyDigitModeToElement(editable, mode);
    updateLayoutBadge(false);
  };

  window.convertSelectionDigits = function (mode) {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const frag = range.extractContents();
      const tmp = document.createElement('div');
      tmp.appendChild(frag);
      applyDigitModeToElement(tmp, mode);
      const inserted = document.createDocumentFragment();
      while (tmp.firstChild) inserted.appendChild(tmp.firstChild);
      range.insertNode(inserted);
      sel.removeAllRanges();
      return;
    }
    const blk = getActiveEditableBlock();
    if (blk) applyDigitModeToElement(blk, mode);
  };

  function wrapDownloadWordMhtml() {
    if (typeof window.downloadWordMhtml === 'function' && !window.downloadWordMhtml.__digitWrapped) {
      const orig = window.downloadWordMhtml;
      const wrapped = function (filename, htmlBody, imgList) {
        const mode = (activePrintLayout && activePrintLayout.digitMode) || (lockedPrintLayout && lockedPrintLayout.digitMode) || 'arabic';
        return orig(filename, convertHtmlStringDigits(htmlBody, mode), imgList);
      };
      wrapped.__digitWrapped = true;
      window.downloadWordMhtml = wrapped;
    }
  }

  // ==================== Selection & Highlight Helpers ====================
  function clearActiveHighlights() {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    editable.querySelectorAll('.pp-active-block').forEach(el => el.classList.remove('pp-active-block'));
    editable.querySelectorAll('.pp-active-img').forEach(el => el.classList.remove('pp-active-img'));
  }

  function highlightActiveBlock(blk) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    editable.querySelectorAll('.pp-active-block').forEach(el => el.classList.remove('pp-active-block'));
    if (blk && isFreeWordUnlocked && blk.id !== 'printPreviewEditable') blk.classList.add('pp-active-block');
  }

  function highlightSelectedImg(imgEl) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    editable.querySelectorAll('.pp-active-img').forEach(el => el.classList.remove('pp-active-img'));
    if (imgEl && isFreeWordUnlocked) { imgEl.classList.add('pp-active-img'); lastSelectedImg = imgEl; }
  }

  function findBlockFromNode(node) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable || !node) return null;
    let cur = node;
    while (cur && cur !== editable) {
      if (cur.nodeType === 1 && /^(P|DIV|LI|TD|TH|H[1-6])$/.test(cur.tagName)) {
        if (!cur.classList.contains('memo-page') && !cur.classList.contains('memo-header') && !cur.classList.contains('photo-grid')) return cur;
      }
      cur = cur.parentNode;
    }
    return null;
  }

  function saveCurrentSelection(ev) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    if (ev && ev.target && ev.target.tagName === 'IMG' && editable.contains(ev.target)) highlightSelectedImg(ev.target);
    const sel = window.getSelection(); if (!sel || sel.rangeCount === 0) return;
    const r = sel.getRangeAt(0);
    if (editable.contains(r.commonAncestorContainer)) {
      lastSavedRange = r.cloneRange();
      const blk = findBlockFromNode(r.startContainer);
      if (blk) { lastActiveBlock = blk; highlightActiveBlock(blk); }
    }
  }

  function restoreLastSelection() {
    if (!lastSavedRange) return null;
    const sel = window.getSelection(); if (!sel) return null;
    try { sel.removeAllRanges(); sel.addRange(lastSavedRange); } catch (e) {}
    return lastSavedRange;
  }

  function getActiveEditableBlock() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) { const blk = findBlockFromNode(sel.anchorNode); if (blk) { lastActiveBlock = blk; highlightActiveBlock(blk); return blk; } }
    if (lastActiveBlock && document.body.contains(lastActiveBlock)) { highlightActiveBlock(lastActiveBlock); return lastActiveBlock; }
    return null;
  }

  function getActiveTableContext() {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return null;
    const sel = window.getSelection();
    let node = (sel && sel.rangeCount > 0 && editable.contains(sel.anchorNode)) ? sel.anchorNode : (lastSavedRange ? lastSavedRange.startContainer : lastActiveBlock);
    let cell = null, row = null, table = null;
    while (node && node !== editable) {
      if (node.nodeType === 1) {
        if (!cell && (node.tagName === 'TD' || node.tagName === 'TH')) cell = node;
        if (!row && node.tagName === 'TR') row = node;
        if (!table && node.tagName === 'TABLE') { table = node; break; }
      }
      node = node.parentNode;
    }
    return table ? { table, row, cell } : null;
  }

  function applyCompressClosingOption(enabled) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    editable.querySelectorAll('.memo-indent, p, div').forEach(el => {
      if (el.children.length === 0 || (el.classList && el.classList.contains('memo-indent'))) {
        const t = (el.textContent || '').trim();
        if (t.includes('จึงเรียนมา')) el.classList.toggle('pp-compress-line', !!enabled);
      }
    });
  }

  function applyPrintLayoutStyles(layout) {
    const cfg = { ...PRINT_LAYOUT_DEFAULT, ...(layout || {}) };
    cfg.indentSize = cfg.indentMm !== undefined ? (Number(cfg.indentMm) / 10) : Number(cfg.indentSize || 2.5);
    const root = document.documentElement;
    root.style.setProperty('--p-margin-top', cfg.marginTop + 'cm'); root.style.setProperty('--p-margin-right', cfg.marginRight + 'cm');
    root.style.setProperty('--p-margin-bottom', cfg.marginBottom + 'cm'); root.style.setProperty('--p-margin-left', cfg.marginLeft + 'cm');
    root.style.setProperty('--p-font-size', cfg.fontSize + 'pt'); root.style.setProperty('--p-line-height', String(cfg.lineHeight));
    root.style.setProperty('--p-para-spacing', cfg.paraSpacing + 'pt'); root.style.setProperty('--p-indent-size', cfg.indentSize + 'cm');
    root.style.setProperty('--p-garuda-size', cfg.garudaSize + 'cm'); root.style.setProperty('--p-table-pad-y', cfg.tablePad + 'px');
    root.style.setProperty('--p-table-pad-x', Math.max(4, Math.round(cfg.tablePad * 1.75)) + 'px'); root.style.setProperty('--p-sig-gap', cfg.sigGapPt + 'pt');
    root.style.setProperty('--p-sig-offset', cfg.sigOffsetPct + '%'); root.style.setProperty('--p-header-gap', cfg.headerGapPt + 'pt');
    root.style.setProperty('--p-letter-spacing', cfg.letterSpacingPx + 'px'); root.style.setProperty('--p-font-family', cfg.fontFamily || PRINT_LAYOUT_DEFAULT.fontFamily);
    let styleTag = document.getElementById('dynamicPrintLayoutStyle');
    if (!styleTag) { styleTag = document.createElement('style'); styleTag.id = 'dynamicPrintLayoutStyle'; document.head.appendChild(styleTag); }
    styleTag.textContent = `@page { size: A4 portrait; margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm; }`;
    applyCompressClosingOption(!!cfg.compressClosing);
  }

  function syncToolbarInputsFromLayout(layout) {
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    const indentMm = layout.indentMm !== undefined ? layout.indentMm : Math.round((layout.indentSize || 2.5) * 10);
    setVal('pp_font_size', layout.fontSize); setVal('pp_line_height', layout.lineHeight); setVal('pp_indent_mm', indentMm);
    setVal('pp_para_spacing', layout.paraSpacing); setVal('pp_m_top', layout.marginTop); setVal('pp_m_left', layout.marginLeft);
    setVal('pp_m_right', layout.marginRight); setVal('pp_m_bottom', layout.marginBottom); setVal('pp_garuda_size', layout.garudaSize);
    setVal('pp_table_pad', layout.tablePad); setVal('pp_sig_gap', layout.sigGapPt ?? 24); setVal('pp_sig_offset', layout.sigOffsetPct ?? 38);
    setVal('pp_header_gap', layout.headerGapPt ?? 8); setVal('pp_letter_spacing', layout.letterSpacingPx ?? 0);
    setVal('pp_digit_mode', layout.digitMode || 'arabic');
    const chk = document.getElementById('pp_compress_closing'); if (chk) chk.checked = !!layout.compressClosing;
  }

  function readLayoutFromToolbarInputs() {
    const num = (id, fb) => { const el = document.getElementById(id); const v = el ? parseFloat(el.value) : NaN; return isNaN(v) ? fb : v; };
    const indentMm = num('pp_indent_mm', 25), chk = document.getElementById('pp_compress_closing'), dm = document.getElementById('pp_digit_mode');
    return {
      ...activePrintLayout, fontSize: num('pp_font_size', PRINT_LAYOUT_DEFAULT.fontSize), lineHeight: num('pp_line_height', PRINT_LAYOUT_DEFAULT.lineHeight),
      indentMm, indentSize: indentMm / 10, paraSpacing: num('pp_para_spacing', PRINT_LAYOUT_DEFAULT.paraSpacing),
      marginTop: num('pp_m_top', PRINT_LAYOUT_DEFAULT.marginTop), marginLeft: num('pp_m_left', PRINT_LAYOUT_DEFAULT.marginLeft),
      marginRight: num('pp_m_right', PRINT_LAYOUT_DEFAULT.marginRight), marginBottom: num('pp_m_bottom', PRINT_LAYOUT_DEFAULT.marginBottom),
      garudaSize: num('pp_garuda_size', PRINT_LAYOUT_DEFAULT.garudaSize), tablePad: num('pp_table_pad', PRINT_LAYOUT_DEFAULT.tablePad),
      sigGapPt: num('pp_sig_gap', PRINT_LAYOUT_DEFAULT.sigGapPt), sigOffsetPct: num('pp_sig_offset', PRINT_LAYOUT_DEFAULT.sigOffsetPct),
      headerGapPt: num('pp_header_gap', PRINT_LAYOUT_DEFAULT.headerGapPt), letterSpacingPx: num('pp_letter_spacing', PRINT_LAYOUT_DEFAULT.letterSpacingPx),
      compressClosing: chk ? !!chk.checked : false, digitMode: dm ? dm.value : (activePrintLayout.digitMode || 'arabic')
    };
  }

  window.loadSavedPrintLayout = function (remoteConfigObj) {
    let loaded = null;
    if (remoteConfigObj && typeof remoteConfigObj === 'object') loaded = remoteConfigObj;
    else if (window.SYSTEM_CONFIG && window.SYSTEM_CONFIG.print_layout_config) {
      try { loaded = typeof window.SYSTEM_CONFIG.print_layout_config === 'string' ? JSON.parse(window.SYSTEM_CONFIG.print_layout_config) : window.SYSTEM_CONFIG.print_layout_config; } catch (e) {}
    }
    if (!loaded) { try { const raw = localStorage.getItem(STORAGE_KEY_LAYOUT); if (raw) loaded = JSON.parse(raw); } catch (e) {} }
    lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...(loaded || {}) }; activePrintLayout = { ...lockedPrintLayout };
    try { localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout)); } catch (e) {}
    applyPrintLayoutStyles(lockedPrintLayout); updateLayoutBadge(true); return lockedPrintLayout;
  };

  function updateLayoutBadge(isLockedMatch) {
    const badge = document.getElementById('ppLayoutLockBadge'); if (!badge) return;
    if (isLockedMatch) { const info = activePrintLayout.updatedAt ? ` (${activePrintLayout.updatedAt})` : ''; badge.className = 'badge bg-success'; badge.innerHTML = `<i class="bi bi-check2-square me-1"></i>ล็อคฟอร์มมาตรฐานแล้ว${info}`; }
    else { badge.className = 'badge bg-warning text-dark'; badge.innerHTML = `<i class="bi bi-exclamation-circle me-1"></i>กำลังปรับแก้ (กด "บันทึกฟอร์ม" เพื่อล็อค)`; }
  }

  function updatePaperSummary() {
    const el = document.getElementById('ppPaperSummary'), editable = document.getElementById('printPreviewEditable'); if (!el || !editable) return;
    const pages = Math.max(1, editable.querySelectorAll('.memo-page, .page-break-before, .word-manual-break').length + 1);
    el.textContent = `ตัวอย่างกระดาษ A4 • ประมาณ ${pages} หน้า`;
  }

  function isCurrentUserAdmin() {
    if (typeof window.getKPCHCurrentUser === 'function') { const u = window.getKPCHCurrentUser(); if (u && u.role === 'ADMIN') return true; }
    const adminNav = document.getElementById('sidebarAdminNav'); if (adminNav && adminNav.style.display !== 'none') return true;
    const adminMb = document.getElementById('adminMobileTabs'); if (adminMb && adminMb.style.display !== 'none') return true;
    return false;
  }

  function setFreeWordMode(unlocked) {
    isFreeWordUnlocked = !!unlocked;
    const editable = document.getElementById('printPreviewEditable'), toolbar = document.getElementById('wordFreeToolbar'), btn = document.getElementById('btnToggleWordUnlock');
    if (editable) editable.setAttribute('contenteditable', isFreeWordUnlocked ? 'true' : 'false');
    if (toolbar) toolbar.style.display = isFreeWordUnlocked ? 'block' : 'none';
    if (!isFreeWordUnlocked) clearActiveHighlights();
    if (btn) {
      btn.className = isFreeWordUnlocked ? 'btn btn-warning text-dark btn-sm fw-bold rounded-3' : 'btn btn-primary btn-sm fw-semibold rounded-3';
      btn.innerHTML = isFreeWordUnlocked ? '<i class="bi bi-unlock-fill me-1"></i>กำลังแก้ไขได้อิสระทั้งหน้า (คลิกแก้ในกระดาษได้เลย)' : '<i class="bi bi-lock-fill me-1"></i>ล็อคข้อความอยู่ (กดเพื่อปลดล็อคแก้เหมือน Word)';
    }
  }

  window.toggleFreeWordMode = function () { setFreeWordMode(!isFreeWordUnlocked); if (isFreeWordUnlocked) document.getElementById('printPreviewEditable')?.focus(); };
  window.insertTemplateTagAtCursor = function (tag) { const editable = document.getElementById('printPreviewEditable'); if (!editable) return; editable.focus(); restoreLastSelection(); document.execCommand('insertText', false, tag); saveCurrentSelection(); };

  window.openPrintPreviewModal = function (htmlContent, options) {
    injectDigitControls();
    wrapDownloadWordMhtml();
    const opts = options || {};
    currentOriginalHtml = htmlContent || ''; currentPreviewTitle = opts.title || 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์';
    currentDocFilename = opts.filename || 'kpch-document'; currentOnPrintCallback = typeof opts.onPrint === 'function' ? opts.onPrint : null;
    currentTemplateFormKey = opts.templateFormKey || ''; lastActiveBlock = null; lastSavedRange = null; lastSelectedImg = null;

    window.loadSavedPrintLayout();
    activePrintLayout = (opts.customLayout && typeof opts.customLayout === 'object') ? { ...lockedPrintLayout, ...opts.customLayout } : { ...lockedPrintLayout };
    syncToolbarInputsFromLayout(activePrintLayout);
    const titleEl = document.getElementById('ppModalTitle'); if (titleEl) titleEl.textContent = currentPreviewTitle;
    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.innerHTML = currentOriginalHtml;
      if (activePrintLayout.digitMode && activePrintLayout.digitMode !== 'arabic') {
        applyDigitModeToElement(editable, activePrintLayout.digitMode);
      }
    }
    applyPrintLayoutStyles(activePrintLayout); updatePaperSummary(); updateLayoutBadge(true);

    const simBanner = document.getElementById('ppAdminSimBanner'), tagsCard = document.getElementById('ppTemplateTagsCard'), tagsBox = document.getElementById('ppTemplateTagsBox');
    if (currentTemplateFormKey) {
      if (simBanner) simBanner.style.display = 'block';
      if (tagsCard && tagsBox) { tagsCard.style.display = 'block'; tagsBox.innerHTML = (opts.templateTags || []).map(t => `<button type="button" class="btn btn-outline-dark btn-sm py-0 px-2" style="font-size:0.72rem;" onmousedown="event.preventDefault()" onclick="insertTemplateTagAtCursor('${t}')">${t}</button>`).join(''); }
    } else { if (simBanner) simBanner.style.display = 'none'; if (tagsCard) tagsCard.style.display = 'none'; }

    const defaultZoom = window.innerWidth < 1380 ? 0.85 : 0.95, zoomRange = document.getElementById('ppZoomRange');
    if (zoomRange) zoomRange.value = String(Math.round(defaultZoom * 100));
    window.adjustPreviewZoom(defaultZoom);

    const saveBtn = document.getElementById('btnSaveAdminPrintLayout');
    if (saveBtn) {
      saveBtn.style.display = isCurrentUserAdmin() ? 'inline-block' : 'none';
      saveBtn.innerHTML = currentTemplateFormKey ? '<i class="bi bi-lock-fill me-1"></i>บันทึกแบบฟอร์มนี้ (ล็อคทุกเครื่อง)' : '<i class="bi bi-lock-fill me-1"></i>บันทึกฟอร์ม (ล็อคทุกเครื่อง)';
    }

    setFreeWordMode(true);
    const modalEl = document.getElementById('printPreviewModal');
    if (modalEl && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  window.openPrintLayoutSettingsPreview = function () {
    const gUrl = window.GARUDA_URL || 'garuda.png';
    const sampleHtml = `<div class="memo-page"><div class="memo-header"><img src="${gUrl}" class="memo-garuda" alt="ครุฑ" onerror="this.style.visibility='hidden'"><div class="memo-title">บันทึกข้อความ</div></div><div class="memo-field"><b>ส่วนราชการ</b> &nbsp; ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง โทร. 02 524 0645</div><div class="memo-field"><b>ที่</b> &nbsp; ศธ 07058.02/ 123 &nbsp;&nbsp;&nbsp; <b>วันที่</b> &nbsp; 29 ธันวาคม 2569</div><div class="memo-field"><b>เรื่อง</b> &nbsp; ตัวอย่างการจัดหน้ารูปแบบมาตรฐานทุกเครื่อง</div><div class="memo-divider"></div><div class="memo-field"><b>เรียน</b> &nbsp; ผู้อำนวยการศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง</div><div class="memo-indent">ปรับระยะขอบ ขนาดตัวอักษร รูปแบบตัวเลข (เลขไทย / อาราบิก) ระยะบรรทัด ย่อหน้า และขนาดครุฑจากแถบด้านซ้าย แล้วกดปุ่ม <b>"บันทึกฟอร์ม (ล็อคทุกเครื่อง)"</b> รหัสนักศึกษาตัวอย่าง 6912345678</div><div class="memo-indent">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ</div><div class="sig-center">ลงชื่อ..................................................<br>(ตัวอย่าง ครูประจำกลุ่ม)<br>ตำแหน่ง บรรณารักษ์ / ครูประจำกลุ่ม</div></div>`;
    window.openPrintPreviewModal(sampleHtml, { title: 'ตั้งค่ารูปแบบหน้ากระดาษและตัวเลขมาตรฐาน (Admin)', filename: 'KPCH_Layout_Sample' });
  };

  window.onLayoutInputChanged = function () { activePrintLayout = readLayoutFromToolbarInputs(); applyPrintLayoutStyles(activePrintLayout); updateLayoutBadge(false); };
  window.applySarabunDefaults = function () {
    const std = { ...PRINT_LAYOUT_DEFAULT, marginTop: 2.0, marginRight: 2.0, marginBottom: 2.0, marginLeft: 2.5, fontSize: 16, lineHeight: 1.28, indentMm: 25, indentSize: 2.5, paraSpacing: 6, garudaSize: 1.5, tablePad: 4, sigGapPt: 24, sigOffsetPct: 38, headerGapPt: 8, letterSpacingPx: 0, compressClosing: false, digitMode: activePrintLayout.digitMode || 'arabic' };
    activePrintLayout = std; syncToolbarInputsFromLayout(std); applyPrintLayoutStyles(std); updateLayoutBadge(false);
  };

  window.resetPreviewToStandard = function () {
    window.loadSavedPrintLayout(); syncToolbarInputsFromLayout(lockedPrintLayout);
    const editable = document.getElementById('printPreviewEditable');
    if (editable && currentOriginalHtml) {
      editable.innerHTML = currentOriginalHtml;
      if (lockedPrintLayout.digitMode && lockedPrintLayout.digitMode !== 'arabic') applyDigitModeToElement(editable, lockedPrintLayout.digitMode);
    }
    lastActiveBlock = null; lastSavedRange = null; lastSelectedImg = null;
    applyPrintLayoutStyles(lockedPrintLayout); updatePaperSummary(); updateLayoutBadge(true);
    const badge = document.getElementById('ppLetterSpacingBadge'); if (badge) badge.textContent = 'ช่องไฟ: ปกติ';
  };

  window.saveAdminPrintLayout = async function () {
    if (!isCurrentUserAdmin()) return Swal.fire('เฉพาะผู้ดูแลระบบ', 'สิทธิ์การบันทึกฟอร์มมาตรฐานกลางสงวนไว้สำหรับ Admin เท่านั้น', 'warning');
    const newLayout = readLayoutFromToolbarInputs(), u = typeof window.getKPCHCurrentUser === 'function' ? window.getKPCHCurrentUser() : null;
    newLayout.updatedAt = new Date().toLocaleString('th-TH'); newLayout.updatedBy = u ? (u.full_name || u.username || 'ADMIN') : 'ADMIN';

    if (currentTemplateFormKey && typeof window.saveFormTemplateToServer === 'function') {
      const clone = getCleanPreviewCloneHtml();
      clone.querySelectorAll('img.memo-garuda').forEach(img => img.replaceWith(document.createTextNode('{{GARUDA_IMG}}')));
      try {
        await window.saveFormTemplateToServer(currentTemplateFormKey, { html: clone.innerHTML, layout: newLayout });
        activePrintLayout = { ...newLayout }; updateLayoutBadge(true);
        Swal.fire({ icon: 'success', title: 'บันทึกแบบฟอร์มนี้ให้ทุกเครื่องแล้ว', text: 'ข้อความที่แก้ไข ตัวเลข ระยะขอบ ช่องไฟ และตารางถูกบันทึกลงระบบกลางเรียบร้อยแล้ว', timer: 2600, showConfirmButton: false });
      } catch (err) { Swal.fire('บันทึกไม่สำเร็จ', err.message || '', 'error'); }
      return;
    }

    lockedPrintLayout = { ...newLayout }; activePrintLayout = { ...newLayout };
    try { localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout)); } catch (e) {}
    applyPrintLayoutStyles(lockedPrintLayout);
    if (typeof window.saveGlobalPrintLayoutToServer === 'function') {
      try {
        const res = await window.saveGlobalPrintLayoutToServer(lockedPrintLayout);
        if (res && res.print_layout_config) { lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...res.print_layout_config }; activePrintLayout = { ...lockedPrintLayout }; localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout)); }
      } catch (err) { return Swal.fire('ซิงค์เซิร์ฟเวอร์ไม่สำเร็จ', err.message || '', 'error'); }
    }
    updateLayoutBadge(true);
    Swal.fire({ icon: 'success', title: 'ล็อคและบันทึกรูปแบบฟอร์มทุกเครื่องแล้ว', text: 'ครูและทุกเครื่องจะใช้ระยะขอบ ฟอนต์ ตัวเลข และเลย์เอาต์เดียวกันทั้งหมด', timer: 2600, showConfirmButton: false });
  };

  // ==================== Word-like Text, Block Nudging & Image Controls ====================
  window.execWordCmd = function (cmd, value) { document.getElementById('printPreviewEditable')?.focus(); restoreLastSelection(); document.execCommand(cmd, false, value || null); saveCurrentSelection(); };
  window.applyBlockJustifyAll = function () { const blk = getActiveEditableBlock(); if (!blk) return; blk.style.textAlign = 'justify'; blk.style.textAlignLast = 'justify'; };
  window.nudgeBlockLeft = function (deltaCm) { const blk = getActiveEditableBlock(); if (!blk) return; const next = Math.round(((parseFloat(blk.dataset.nudgeLeftCm || '0') || 0) + deltaCm) * 100) / 100; blk.dataset.nudgeLeftCm = String(next); blk.style.setProperty('margin-left', next + 'cm', 'important'); };
  window.nudgeBlockIndent = function (deltaCm) { const blk = getActiveEditableBlock(); if (!blk) return; const cur = blk.dataset.indentCm !== undefined ? parseFloat(blk.dataset.indentCm) : (blk.classList.contains('memo-indent') ? (activePrintLayout.indentSize || 2.5) : 0), next = Math.max(0, Math.round((cur + deltaCm) * 100) / 100); blk.dataset.indentCm = String(next); blk.style.setProperty('text-indent', next + 'cm', 'important'); };
  window.setBlockIndent = function (cmVal) { const blk = getActiveEditableBlock(); if (!blk) return; blk.dataset.indentCm = String(cmVal); blk.style.setProperty('text-indent', cmVal + 'cm', 'important'); };
  window.nudgeBlockBottom = function (deltaPx) { const blk = getActiveEditableBlock(); if (!blk) return; const cur = parseFloat(blk.dataset.nudgeBottomPx || getComputedStyle(blk).marginBottom || '0') || 0, next = Math.max(0, cur + deltaPx); blk.dataset.nudgeBottomPx = String(next); blk.style.setProperty('margin-bottom', next + 'px', 'important'); };
  window.nudgeBlockTop = function (deltaPx) { const blk = getActiveEditableBlock(); if (!blk) return; const cur = parseFloat(blk.dataset.nudgeTopPx || getComputedStyle(blk).marginTop || '0') || 0, next = cur + deltaPx; blk.dataset.nudgeTopPx = String(next); blk.style.setProperty('margin-top', next + 'px', 'important'); };
  window.nudgeBlockLineHeight = function (delta) { const blk = getActiveEditableBlock(); if (!blk) return; const cur = parseFloat(blk.dataset.lh || activePrintLayout.lineHeight || 1.35), next = Math.max(0.85, Math.min(2.6, Math.round((cur + delta) * 100) / 100)); blk.dataset.lh = String(next); blk.style.setProperty('line-height', String(next), 'important'); };
  window.insertTabAtCursor = function () { document.getElementById('printPreviewEditable')?.focus(); restoreLastSelection(); document.execCommand('insertHTML', false, '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'); saveCurrentSelection(); };
  window.insertBlankLineAtCursor = function () { document.getElementById('printPreviewEditable')?.focus(); restoreLastSelection(); document.execCommand('insertHTML', false, '<div style="height:1em;">&nbsp;</div>'); saveCurrentSelection(); };
  window.insertPageBreakAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return; editable.focus(); restoreLastSelection();
    const sel = window.getSelection(); if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0), brDiv = document.createElement('div');
    brDiv.className = 'word-manual-break'; brDiv.style.pageBreakBefore = 'always'; brDiv.innerHTML = '&nbsp;';
    range.collapse(false); range.insertNode(brDiv); range.setStartAfter(brDiv); range.collapse(true);
    sel.removeAllRanges(); sel.addRange(range); saveCurrentSelection(); updatePaperSummary();
  };

  window.adjustLetterSpacing = function (deltaPx) {
    const sel = window.getSelection(), badge = document.getElementById('ppLetterSpacingBadge');
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0), parent = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
      if (parent && parent.dataset && parent.dataset.ppSpan === '1') { const next = Math.round(((parseFloat(parent.dataset.ls || '0') || 0) + deltaPx) * 100) / 100; parent.dataset.ls = String(next); parent.style.letterSpacing = next + 'px'; if (badge) badge.textContent = `ช่องไฟ: ${next === 0 ? 'ปกติ' : next + 'px'}`; return; }
      const span = document.createElement('span'); span.dataset.ppSpan = '1'; span.dataset.ls = String(deltaPx); span.style.letterSpacing = deltaPx + 'px';
      try { span.appendChild(range.extractContents()); range.insertNode(span); sel.removeAllRanges(); const r2 = document.createRange(); r2.selectNodeContents(span); sel.addRange(r2); saveCurrentSelection(); if (badge) badge.textContent = `ช่องไฟ: ${deltaPx}px`; } catch (e) {}
      return;
    }
    const blk = getActiveEditableBlock(); if (!blk) return;
    const next = Math.round(((parseFloat(blk.dataset.ls || '0') || 0) + deltaPx) * 100) / 100; blk.dataset.ls = String(next); blk.style.letterSpacing = next + 'px';
    if (badge) badge.textContent = `ช่องไฟ: ${next === 0 ? 'ปกติ' : next + 'px'}`;
  };

  window.adjustFontSizeDelta = function (deltaPt) {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0), parent = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
      const basePt = parseFloat((parent && parent.dataset && parent.dataset.fs) || activePrintLayout.fontSize || 16), next = Math.max(8, Math.min(36, basePt + deltaPt));
      if (parent && parent.dataset && parent.dataset.ppSpan === '1') { parent.dataset.fs = String(next); parent.style.setProperty('font-size', next + 'pt', 'important'); return; }
      const span = document.createElement('span'); span.dataset.ppSpan = '1'; span.dataset.fs = String(next); span.style.setProperty('font-size', next + 'pt', 'important');
      try { span.appendChild(range.extractContents()); range.insertNode(span); sel.removeAllRanges(); } catch (e) {}
      return;
    }
    const blk = getActiveEditableBlock(); if (!blk) return;
    const cur = parseFloat(blk.dataset.fs || activePrintLayout.fontSize || 16), next = Math.max(8, Math.min(36, cur + deltaPt));
    blk.dataset.fs = String(next); blk.style.setProperty('font-size', next + 'pt', 'important');
  };

  window.resetSelectionFormat = function () {
    const badge = document.getElementById('ppLetterSpacingBadge'), blk = getActiveEditableBlock();
    if (blk) {
      blk.style.letterSpacing = ''; blk.style.fontSize = ''; blk.style.marginLeft = ''; blk.style.marginTop = ''; blk.style.marginBottom = ''; blk.style.textIndent = ''; blk.style.lineHeight = ''; blk.style.textAlignLast = '';
      delete blk.dataset.ls; delete blk.dataset.fs; delete blk.dataset.lh; delete blk.dataset.nudgeLeftCm; delete blk.dataset.nudgeTopPx; delete blk.dataset.nudgeBottomPx; delete blk.dataset.indentCm;
    }
    if (badge) badge.textContent = 'ช่องไฟ: ปกติ';
  };

  window.normalizeAllFontsOnPage = function () {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    const baseSize = activePrintLayout.fontSize || 16;
    editable.querySelectorAll('*').forEach(el => {
      if (el.classList.contains('memo-title') || el.classList.contains('doc-title-center') || el.tagName === 'TABLE' || el.closest('table')) return;
      el.style.fontFamily = ''; if (el.style.fontSize && !el.closest('.memo-title')) el.style.fontSize = baseSize + 'pt';
    });
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `ปรับอักษรเท่ากัน ${baseSize}pt ทั้งหน้าแล้ว`, showConfirmButton: false, timer: 1400 });
  };

  window.justifyAllParagraphsOnPage = function () {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    editable.querySelectorAll('.memo-indent, .doc-section-indent, p').forEach(el => { el.style.textAlign = 'justify'; });
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'จัดเต็มแนวทุกย่อหน้าแล้ว', showConfirmButton: false, timer: 1400 });
  };

  function getTargetPreviewImage() {
    if (lastSelectedImg && document.body.contains(lastSelectedImg)) return lastSelectedImg;
    const editable = document.getElementById('printPreviewEditable'), firstPhoto = editable ? editable.querySelector('.photo-grid img, .print-img-box img') : null;
    if (firstPhoto) highlightSelectedImg(firstPhoto);
    return firstPhoto;
  }

  window.imgSizeDelta = function (deltaPx) {
    const img = getTargetPreviewImage(); if (!img) return Swal.fire('คลิกที่รูปภาพในกระดาษก่อน', '', 'info');
    const curH = parseFloat(img.dataset.customH || img.getBoundingClientRect().height || 220), nextH = Math.max(80, Math.min(720, Math.round(curH + deltaPx)));
    img.dataset.customH = String(nextH); img.style.setProperty('max-height', nextH + 'px', 'important'); img.style.setProperty('height', nextH + 'px', 'important');
    img.style.setProperty('width', 'auto', 'important'); img.style.setProperty('max-width', '100%', 'important');
  };

  window.imgMoveOrder = function (dir) {
    const img = getTargetPreviewImage(); if (!img) return Swal.fire('คลิกที่รูปภาพในกระดาษก่อน', '', 'info');
    const itemNode = img.closest('.photo-item-wrap') || img, parent = itemNode.parentNode; if (!parent) return;
    if (dir < 0 && itemNode.previousElementSibling) parent.insertBefore(itemNode, itemNode.previousElementSibling);
    else if (dir > 0 && itemNode.nextElementSibling) parent.insertBefore(itemNode.nextElementSibling, itemNode);
  };

  window.imgGridLayout = function (cols) {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return;
    const targetImg = lastSelectedImg && document.body.contains(lastSelectedImg) ? lastSelectedImg : null;
    const grids = (targetImg && targetImg.closest('.photo-grid')) ? [targetImg.closest('.photo-grid')] : Array.from(editable.querySelectorAll('.photo-grid'));
    if (!grids.length) return Swal.fire('ไม่พบกลุ่มรูปภาพในหน้านี้', '', 'info');
    grids.forEach(g => g.classList.toggle('photo-cols-1', cols === 1));
  };

  window.imgDeleteSelected = function () {
    const img = getTargetPreviewImage(); if (!img) return Swal.fire('คลิกที่รูปภาพในกระดาษก่อน', '', 'info');
    (img.closest('.photo-item-wrap') || img).remove(); lastSelectedImg = null;
  };

  window.tableAddRow = function () { const ctx = getActiveTableContext(); if (!ctx || !ctx.row) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const newRow = ctx.row.cloneNode(true); newRow.querySelectorAll('td, th').forEach(c => { c.innerHTML = '&nbsp;'; c.classList.remove('pp-active-block'); }); ctx.row.parentNode.insertBefore(newRow, ctx.row.nextSibling); };
  window.tableDeleteRow = function () { const ctx = getActiveTableContext(); if (!ctx || !ctx.row) return Swal.fire('คลิกในตารางก่อน', '', 'info'); if (ctx.table.rows.length <= 1) return Swal.fire('ลบไม่ได้', 'ต้องเหลืออย่างน้อย 1 แถว', 'warning'); ctx.row.remove(); };
  window.tableAddCol = function () { const ctx = getActiveTableContext(); if (!ctx) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const colIdx = ctx.cell ? ctx.cell.cellIndex : -1; Array.from(ctx.table.rows).forEach((r, rIdx) => { const nc = document.createElement((rIdx === 0 && r.querySelector('th')) ? 'th' : 'td'); nc.innerHTML = '&nbsp;'; if (colIdx >= 0 && colIdx < r.cells.length - 1) r.insertBefore(nc, r.cells[colIdx + 1]); else r.appendChild(nc); }); };
  window.tableDeleteCol = function () { const ctx = getActiveTableContext(); if (!ctx || !ctx.cell) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const colIdx = ctx.cell.cellIndex; if (ctx.row && ctx.row.cells.length <= 1) return Swal.fire('ลบไม่ได้', 'ต้องเหลืออย่างน้อย 1 คอลัมน์', 'warning'); Array.from(ctx.table.rows).forEach(r => { if (r.cells[colIdx]) r.deleteCell(colIdx); }); };
  window.tableColWidthDelta = function (deltaPx) { const ctx = getActiveTableContext(); if (!ctx || !ctx.cell) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const colIdx = ctx.cell.cellIndex, nextW = Math.max(28, Math.round(ctx.cell.getBoundingClientRect().width + deltaPx)); Array.from(ctx.table.rows).forEach(r => { if (r.cells[colIdx]) r.cells[colIdx].style.width = nextW + 'px'; }); };
  window.tableCellPadDelta = function (deltaPx) { const ctx = getActiveTableContext(); if (!ctx) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const cur = parseFloat(ctx.table.dataset.cellPad || activePrintLayout.tablePad || 4), next = Math.max(1, Math.min(20, cur + deltaPx)); ctx.table.dataset.cellPad = String(next); ctx.table.querySelectorAll('th, td').forEach(c => { c.style.padding = `${next}px ${Math.max(4, Math.round(next * 1.75))}px`; }); };
  window.tableToggleBorders = function () { const ctx = getActiveTableContext(); if (!ctx) return Swal.fire('คลิกในตารางก่อน', '', 'info'); const noBorder = ctx.table.dataset.noBorder === '1'; ctx.table.dataset.noBorder = noBorder ? '0' : '1'; ctx.table.querySelectorAll('th, td').forEach(c => { c.style.setProperty('border', noBorder ? '1px solid #000000' : 'none', 'important'); }); };
  window.insertNewTableAtCursor = function () { const editable = document.getElementById('printPreviewEditable'); if (!editable) return; editable.focus(); restoreLastSelection(); document.execCommand('insertHTML', false, `<table class="doc-table" style="width:100%;border-collapse:collapse;margin:8px 0;"><thead><tr><th>หัวข้อ 1</th><th>หัวข้อ 2</th><th>หัวข้อ 3</th></tr></thead><tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p>&nbsp;</p>`); saveCurrentSelection(); };

  window.adjustPreviewZoom = function (scale) { const wrap = document.getElementById('printPreviewZoomWrap'), lbl = document.getElementById('ppZoomLabel'), s = Math.max(0.4, Math.min(1.5, parseFloat(scale) || 1)); if (wrap) wrap.style.transform = `scale(${s})`; if (lbl) lbl.textContent = Math.round(s * 100) + '%'; };

  function getCleanPreviewCloneHtml() {
    const editable = document.getElementById('printPreviewEditable'); if (!editable) return null;
    const clone = editable.cloneNode(true);
    clone.querySelectorAll('.pp-active-block').forEach(el => el.classList.remove('pp-active-block'));
    clone.querySelectorAll('.pp-active-img').forEach(el => el.classList.remove('pp-active-img'));
    return clone;
  }

  window.printFromPreviewModal = function () {
    const printContainer = document.getElementById('printOnlyContainer'), clone = getCleanPreviewCloneHtml();
    if (!clone || !printContainer) return;
    applyPrintLayoutStyles(activePrintLayout); printContainer.innerHTML = clone.innerHTML;
    if (typeof currentOnPrintCallback === 'function') { try { currentOnPrintCallback(); } catch (e) {} }
    const imgs = Array.from(printContainer.querySelectorAll('img'));
    Promise.all(imgs.map(img => new Promise(resolve => { if (img.complete) return resolve(); img.onload = resolve; img.onerror = resolve; setTimeout(resolve, 2500); }))).then(() => {
      window.__isPrintingFromPreview = true;
      setTimeout(() => { try { window.print(); } finally { setTimeout(() => { window.__isPrintingFromPreview = false; }, 400); } }, 150);
    });
  };

  window.exportWordFromPreviewModal = async function () {
    const clone = getCleanPreviewCloneHtml(); if (!clone) return;
    if (typeof currentOnPrintCallback === 'function') { try { currentOnPrintCallback(); } catch (e) {} }
    const imgList = [];
    Array.from(clone.querySelectorAll('img')).forEach((img, idx) => { const src = img.getAttribute('src'); if (src) { const cid = `preview_img_${idx}`; imgList.push({ cid, url: src }); img.setAttribute('src', `cid:${cid}`); } });
    if (typeof window.downloadWordMhtml === 'function') await window.downloadWordMhtml(currentDocFilename, clone.innerHTML, imgList);
  };

  const _nativePrint = window.print.bind(window);
  window.print = function () {
    if (window.__isPrintingFromPreview) return _nativePrint();
    const container = document.getElementById('printOnlyContainer');
    if (container && container.innerHTML && container.innerHTML.trim() !== '') { window.openPrintPreviewModal(container.innerHTML, { title: 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์' }); return; }
    return _nativePrint();
  };

  window.refreshAppEverything = async function (btnEl) {
    const icon = btnEl ? btnEl.querySelector('i') : null; if (icon) icon.classList.add('spin-refreshing'); if (btnEl) btnEl.disabled = true;
    try {
      if (typeof window.loadPublicData === 'function') await window.loadPublicData();
      if (typeof window.loadDashboardData === 'function' && typeof window.getKPCHCurrentUser === 'function' && window.getKPCHCurrentUser()) await window.loadDashboardData(true);
      if (typeof window.checkSystemStatusNow === 'function') await window.checkSystemStatusNow(false);
      window.loadSavedPrintLayout();
      if (window.Swal) Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'รีเฟรชข้อมูลและรูปแบบฟอร์มล่าสุดแล้ว', showConfirmButton: false, timer: 1800 });
    } catch (err) { console.error('Refresh error:', err); }
    finally { if (icon) icon.classList.remove('spin-refreshing'); if (btnEl) btnEl.disabled = false; }
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectDigitControls();
    wrapDownloadWordMhtml();
    window.loadSavedPrintLayout();
    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.addEventListener('mouseup', saveCurrentSelection);
      editable.addEventListener('keyup', saveCurrentSelection);
      editable.addEventListener('focusin', saveCurrentSelection);
    }
  });
})();
